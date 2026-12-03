import { z } from 'zod';

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/);
const evidenceId = z.string().regex(/^[A-E]$/);
const text = z.string().trim().min(1).max(800);
const time = z.string().regex(/^D[01] (?:[01]\d|2[0-3]):[0-5]\d$/);
const asset = z.object({
  path: z.string().regex(/^\/case-art\/[a-z0-9-]+\.(svg|png|webp|jpg)$/),
  alt: text,
});
const evidence = z.object({
  id: evidenceId,
  title: text,
  kind: z.enum(['Statement', 'Receipt', 'Inventory', 'Electronic log', 'Map', 'Photograph', 'Schedule', 'Report', 'Letter', 'Access record', 'Message', 'Timeline']),
  lines: z.array(text).min(2).max(12),
  transcript: text,
  asset: asset.optional(),
});
const options = z.array(z.object({ id: slug, text })).min(2).max(6);

export const caseSchema = z.object({
  brief: z.object({
    id: slug,
    version: z.number().int().positive(),
    title: text,
    intro: text,
    facts: z.array(text).min(2).max(8),
    difficulty: z.enum(['standard', 'challenging']),
    minutes: z.number().int().min(1).max(10),
    theme: slug,
    prompt: text,
  }),
  evidence: z.array(evidence).length(5),
  questions: z.array(z.object({ id: slug, text, options })).min(1).max(3),
  solution: z.object({
    lie: evidenceId,
    claim: text,
    answers: z.record(slug, slug),
    support: z.array(z.array(evidenceId).min(2).max(3)).min(1).max(6),
    contradictions: z.array(z.object({ with: evidenceId, explanation: text })).min(1),
    explanation: text,
    scenes: z.array(z.object({ at: time, title: text, text, refs: z.array(evidenceId).max(5) })).min(3).max(8),
  }),
  license: text,
}).superRefine((value, context) => {
  const issue = (message: string, path: (string | number)[]) => context.addIssue({ code: 'custom', message, path });
  const ids = new Set(value.evidence.map((record) => record.id));
  const questionIds = new Set(value.questions.map((question) => question.id));
  const { solution } = value;
  if (ids.size !== 5) issue('Use five distinct evidence IDs.', ['evidence']);
  if (questionIds.size !== value.questions.length) issue('Duplicate question ID.', ['questions']);
  if (!ids.has(solution.lie)) issue('Designate exactly one existing fragment as false.', ['solution', 'lie']);
  for (const question of value.questions) {
    const choices = new Set(question.options.map((option) => option.id));
    const answer = solution.answers[question.id];
    if (choices.size !== question.options.length || !answer || !choices.has(answer)) {
      issue('Each question requires distinct options and a matching correct answer.', ['questions', question.id]);
    }
  }
  if (Object.keys(solution.answers).some((id) => !questionIds.has(id))) issue('Unknown answer question.', ['solution', 'answers']);
  const contradictionIds = new Set(solution.contradictions.map((relation) => relation.with));
  if (contradictionIds.size !== solution.contradictions.length || [...contradictionIds].some((id) => !ids.has(id) || id === solution.lie)) {
    issue('Contradictions reference distinct, truthful evidence.', ['solution', 'contradictions']);
  }
  const supportKeys = new Set<string>();
  for (const combination of solution.support) {
    const key = [...combination].sort().join('');
    if (new Set(combination).size !== combination.length || supportKeys.has(key)
      || combination.some((id) => !ids.has(id) || id === solution.lie)
      || !combination.some((id) => contradictionIds.has(id))) {
      issue('Each scoring combination must be unique and contain truthful evidence that establishes a contradiction.', ['solution', 'support']);
    }
    supportKeys.add(key);
  }
  let previous = '';
  for (const scene of solution.scenes) {
    if (scene.at <= previous || scene.refs.some((id) => !ids.has(id)) || new Set(scene.refs).size !== scene.refs.length) {
      issue('Timeline must be strictly ordered and cite unique known records.', ['solution', 'scenes']);
    }
    previous = scene.at;
  }
});

export type CaseDefinition = z.infer<typeof caseSchema>;
