import { z } from 'zod';

const ref = z.string().regex(/^[A-E]$/);
const verdict = z.object({
  lie: z.union([ref, z.literal('')]),
  answers: z.record(z.string().regex(/^[a-z0-9-]{1,40}$/), z.string().regex(/^[a-z0-9-]{1,40}$/))
    .refine((answers) => Object.keys(answers).length <= 3),
  support: z.array(ref).max(3).refine((ids) => new Set(ids).size === ids.length),
});
export const moveSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('share') }).strict(),
  z.object({ kind: z.literal('pin'), id: ref, enabled: z.boolean() }).strict(),
  z.object({ kind: z.literal('suspect'), id: ref, enabled: z.boolean() }).strict(),
  z.object({ kind: z.literal('link'), refs: z.tuple([ref, ref]), enabled: z.boolean() }).strict(),
  z.object({ kind: z.literal('draft'), verdict }).strict(),
  z.object({ kind: z.literal('lock'), verdict, confirmed: z.literal(true) }).strict(),
]);
