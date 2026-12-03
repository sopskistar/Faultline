import { context, reddit, redis } from '@devvit/web/server';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';
import { findCase, practiceCase } from '../cases/catalog';
import { dayKey, DAY_MS, type CaseInstance } from '../cases/engine';
import type { CaseDefinition } from '../cases/schema';
import { applyMove, getView } from '../services/game';
import { getProfile } from '../services/profiles';
import { atomic } from '../storage/transactions';
import { joinCase, playerKey, postKey, type Player } from '../services/players';

const ref = z.string().regex(/^[A-E]$/);
const verdict = z.object({
  lie: z.union([ref, z.literal('')]),
  answers: z.record(z.string().regex(/^[a-z0-9-]{1,40}$/), z.string().regex(/^[a-z0-9-]{1,40}$/))
    .refine((answers) => Object.keys(answers).length <= 3),
  support: z.array(ref).max(3).refine((ids) => new Set(ids).size === ids.length),
});
const moveSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('share') }).strict(),
  z.object({ kind: z.literal('pin'), id: ref, enabled: z.boolean() }).strict(),
  z.object({ kind: z.literal('suspect'), id: ref, enabled: z.boolean() }).strict(),
  z.object({ kind: z.literal('link'), refs: z.tuple([ref, ref]), enabled: z.boolean() }).strict(),
  z.object({ kind: z.literal('draft'), verdict }).strict(),
  z.object({ kind: z.literal('lock'), verdict, confirmed: z.literal(true) }).strict(),
]);

async function currentPosition() {
  const { postId } = context;
  if (!postId) return undefined;
  const raw = await redis.get(postKey(postId));
  if (!raw) return undefined;
  const instance: CaseInstance = JSON.parse(raw);
  const definition = findCase(instance.id, instance.version);
  return definition ? { postId, definition, instance } : undefined;
}

export const game = new Hono();

game.use('/move', bodyLimit({
  maxSize: 2048,
  onError: (c) => c.json({ error: 'The investigation update is too large.' }, 413),
}));
game.use('*', async (c, next) => {
  const { userId } = context;
  if (c.req.method === 'POST' && userId) {
    const now = Date.now();
    const bucket = `faultline:v1:rate:${userId}:${Math.floor(now / 60_000)}`;
    await redis.set(bucket, '0', { nx: true, expiration: new Date(now + 125_000) });
    if (await redis.incrBy(bucket, 1) > 65) return c.json({ error: 'Too many updates. Try again in a minute.' }, 429);
  }
  await next();
});

game.get('/profile', async (c) => {
  if (!context.userId) return c.json({ error: 'Sign in to see your profile.' }, 401);
  return c.json({ profile: await getProfile(redis, context.userId, Date.now()) });
});

game.post('/clear-profile', async (c) => {
  if (!context.userId) return c.json({ error: 'Sign in to manage your profile.' }, 401);
  if (c.req.header('X-Faultline-Confirm') !== 'clear') return c.json({ error: 'Confirm the deletion first.' }, 400);
  const key = playerKey(context.userId);
  const blocked = await atomic(redis, [key], async () => {
    const records = Object.values(await redis.hGetAll(key)).map((value) => JSON.parse(value) as Player);
    if (records.some((row) => row.kind === 'daily' && row.closesAt > Date.now())) return { value: true };
    return { value: false, async write(tx) { await tx.del(key); } };
  });
  if (blocked) return c.json({ error: 'Deletion will be available after the active daily case closes.' }, 409);
  return c.json({ success: true });
});

game.get('/state', async (c) => {
  const position = await currentPosition();
  if (!position) return c.json({ state: null });
  return c.json({ state: await getView(redis, position, context.userId, Date.now()) });
});

game.post('/join', async (c) => {
  const { userId } = context;
  if (!userId) return c.json({ error: 'Sign in to Reddit to investigate.' }, 401);
  const position = await currentPosition();
  if (!position) return c.json({ error: 'Open an active Faultline case.' }, 404);
  const { definition, postId, instance } = position;
  const player = await joinCase(redis, postId, userId, instance, definition.evidence.map((record) => record.id), Date.now);
  if (!player) return c.json({ error: 'This case has closed.' }, 409);
  return c.json({ state: await getView(redis, position, userId, Date.now()) });
});

game.post('/move', async (c) => {
  const { userId } = context;
  if (!userId) return c.json({ error: 'Sign in to Reddit to investigate.' }, 401);
  if (!c.req.header('Content-Type')?.startsWith('application/json')) return c.json({ error: 'Use the investigation controls.' }, 415);
  const bytes = await c.req.arrayBuffer();
  if (bytes.byteLength > 2048) return c.json({ error: 'The investigation update is too large.' }, 413);
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return c.json({ error: 'Invalid investigation update.' }, 400);
  }
  const parsed = moveSchema.safeParse(raw);
  if (!parsed.success) return c.json({ error: 'Invalid investigation update.' }, 400);
  const position = await currentPosition();
  if (!position) return c.json({ error: 'Open an active Faultline case.' }, 404);
  const error = await applyMove(redis, position, userId, parsed.data, Date.now);
  return error ? c.json({ error }, 409) : c.json({ state: await getView(redis, position, userId, Date.now()) });
});

export async function createCasePost(definition: CaseDefinition, instance: CaseInstance) {
  const title = instance.kind === 'daily' ? `Faultline #${instance.number} | ${definition.brief.title}`
    : instance.kind === 'practice' ? `Faultline practice | ${definition.brief.title}`
      : `Faultline collaboration test | ${definition.brief.title}`;
  const post = await reddit.submitCustomPost({
    title,
    entry: 'default',
    postData: { faultline: { ...instance } },
  });
  await redis.set(postKey(post.id), JSON.stringify(instance));
  return post.id;
}

export async function createTrainingPost(kind: 'test' | 'practice') {
  if (!practiceCase) throw Error('The public practice case is unavailable.');
  const at = Date.now();
  return createCasePost(practiceCase, {
    id: practiceCase.brief.id,
    version: practiceCase.brief.version,
    kind,
    date: dayKey(at),
    number: 0,
    openedAt: at,
    closesAt: kind === 'practice' ? 0 : at + DAY_MS,
  });
}
