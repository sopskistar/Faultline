import type { Score, Verdict } from '../../shared/case.ts';
import type { CaseDefinition } from './schema.ts';

export const DAY_MS = 86_400_000;
const dailyRelease = [2, 5, 9, 13, 17].map((hours) => hours * 3_600_000);
const practiceRelease = [15, 30, 45, 60, 75].map((seconds) => seconds * 1000);

export type CaseInstance = {
  id: string;
  version: number;
  kind: 'daily' | 'practice' | 'test';
  date: string;
  number: number;
  rehearsal?: true;
  openedAt: number;
  closesAt: number;
};

export function dayKey(now: number) {
  return new Date(now).toISOString().slice(0, 10);
}

export function dailyWindow(date: string) {
  const openedAt = Date.parse(`${date}T00:00:00Z`);
  return { openedAt, closesAt: openedAt + DAY_MS };
}

export type Calendar = { start: string; firstOpenedAt?: number; cases: { id: string; version: number }[] };

export function selectDaily(calendar: Calendar, now: number): CaseInstance | undefined {
  const date = dayKey(now);
  const window = dailyWindow(date);
  const index = (window.openedAt - dailyWindow(calendar.start).openedAt) / DAY_MS;
  const entry = calendar.cases[index];
  if (!entry) return undefined;
  const openedAt = index === 0 && calendar.firstOpenedAt !== undefined
    ? Math.max(window.openedAt, calendar.firstOpenedAt) : window.openedAt;
  return { ...entry, ...window, openedAt, kind: 'daily', date, number: index + 1 };
}

export function refreshFutureVersions(calendar: Calendar, latest: Calendar['cases'], now: number): Calendar {
  // Keep today's entry immutable even if an installation upgrade races its publication.
  const firstDay = dailyWindow(calendar.start).openedAt;
  const today = dailyWindow(dayKey(now)).openedAt;
  const revisions = new Map(latest.map(({ id, version }) => [id, version]));
  let changed = false;
  const cases = calendar.cases.map((entry, index) => {
    const version = revisions.get(entry.id);
    if (firstDay + index * DAY_MS <= today || version === undefined || version <= entry.version) return entry;
    changed = true;
    return { id: entry.id, version };
  });
  return changed ? { ...calendar, cases } : calendar;
}

export function releasePlan(instance: CaseInstance, joinedAt?: number) {
  const base = instance.kind === 'practice' ? joinedAt : instance.openedAt;
  if (base === undefined) return [];
  if (instance.kind === 'practice') return practiceRelease.map((offset) => base + offset);
  if (instance.kind === 'test' && instance.rehearsal) {
    // Give both initial investigators time to share, and supply independent proof promptly.
    return [30, 30, 2, 3, 4].map((minutes) => base + minutes * 60_000);
  }
  const span = Math.min(DAY_MS, instance.closesAt - base);
  return dailyRelease.map((offset) => base + Math.floor(offset * span / DAY_MS));
}

export function balancedFragment(ids: string[], counts: Record<string, number>) {
  return ids.reduce((best, id) => (counts[id] ?? 0) < (counts[best] ?? 0) ? id : best);
}

export function validVerdict(definition: CaseDefinition, verdict: Verdict, available: Set<string>) {
  return available.has(verdict.lie)
    && verdict.support.length >= 2
    && verdict.support.length <= 3
    && new Set(verdict.support).size === verdict.support.length
    && verdict.support.every((id) => id !== verdict.lie && available.has(id))
    && Object.keys(verdict.answers).length === definition.questions.length
    && definition.questions.every((question) => question.options.some((option) => option.id === verdict.answers[question.id]));
}

export function scoreVerdict(definition: CaseDefinition, verdict: Verdict): Score {
  const { solution } = definition;
  const lie = verdict.lie === solution.lie ? 40 : 0;
  const correct = definition.questions.filter((question) => verdict.answers[question.id] === solution.answers[question.id]).length;
  const reconstruction = Math.round(40 * correct / definition.questions.length);
  const selected = [...verdict.support].sort().join('');
  const support = solution.support.some((combination) => [...combination].sort().join('') === selected) ? 20 : 0;
  return { lie, reconstruction, support, total: lie + reconstruction + support };
}
