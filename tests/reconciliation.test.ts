import assert from 'node:assert/strict';
import test from 'node:test';
import { dailyWindow, refreshFutureVersions, releasePlan, selectDaily, type CaseInstance } from '../src/server/cases/engine.ts';
import { matchesDailyPost, reconcileDailyPost } from '../src/server/services/daily-posts.ts';
import { authorizePostManager } from '../src/server/services/moderation.ts';
import { moveSchema } from '../src/server/routes/move-schema.ts';

const clock = Date.parse('2026-12-04T00:04:00Z');
const daily: CaseInstance = { ...dailyWindow('2026-12-04'), date: '2026-12-04', kind: 'daily', id: 'test', version: 1, number: 2 };

function mockedStore() {
  const keys = new Map<string, string>(), hashes = new Map<string, Record<string, string>>();
  return { keys, hashes, async get(key: string) { return keys.get(key); },
    async set(key: string, value: string, options?: { nx: boolean }) {
      if (options?.nx && keys.has(key)) return undefined;
      keys.set(key, value); return 'OK';
    },
    async hSet(key: string, fields: Record<string, string>) {
      hashes.set(key, { ...hashes.get(key), ...fields });
    },
  };
}

test('parallel scheduler runs reserve a single post and restore its stable mapping', async () => {
  const store = mockedStore();
  let published: string | undefined;
  let submits = 0;
  const submit = async () => { submits++; await new Promise((resolve) => setTimeout(resolve, 10)); return published = 't3_one'; };
  const run = () => reconcileDailyPost(store, daily, 'Case', submit, async () => published);
  await Promise.all(Array.from({ length: 5 }, run));
  assert.deepEqual(await run(), { status: 'open', postId: 't3_one' });
  assert.equal(submits, 1);
  assert.equal(store.hashes.get('faultline:v1:archive')?.[daily.date] !== undefined, true);
  assert.deepEqual(JSON.parse(store.keys.get('faultline:v1:post:t3_one')!), daily);
});

test('ambiguous submit waits for Reddit evidence and a later run repairs it without resubmitting', async () => {
  const store = mockedStore();
  let submits = 0;
  let found: string | undefined;
  const run = () => reconcileDailyPost(store, daily, 'Case', async () => { submits++; throw Error('ambiguous'); }, async () => found);
  await assert.rejects(run(), /ambiguous/);
  assert.deepEqual(await run(), { status: 'pending-post-check' });
  found = 't3_recovered';
  assert.deepEqual(await run(), { status: 'open', postId: found });
  assert.equal(submits, 1);
  assert.equal(matchesDailyPost(daily, daily), true);
  for (const patch of [{ version: 2 }, { date: '2026-12-03' }, { closesAt: 0 }, { kind: 'test' }]) {
    assert.equal(matchesDailyPost({ ...daily, ...patch }, daily), false);
  }
});

test('late calendar updates preserve today and past case versions and stage only future editions', () => {
  const calendar = { start: '2026-12-03', cases: ['first', 'second', 'third'].map((id) => ({ id, version: 1 })) };
  const changed = refreshFutureVersions(calendar, calendar.cases.map((entry) => ({ ...entry, version: 2 })), clock);
  assert.deepEqual(changed.cases.map(({ version }) => version), [1, 1, 2]);
  assert.equal(selectDaily(changed, Date.parse('2026-12-05T17:00:00Z'))?.version, 2);
  assert.deepEqual(calendar.cases.map(({ version }) => version), [1, 1, 1]);
});

test('collaboration rehearsal protects first assignments and supplies independent proof in minutes', () => {
  const rehearsal = { ...daily, kind: 'test' as const, rehearsal: true as const };
  const releases = releasePlan(rehearsal);
  assert.ok(releases[0]! > releases[4]!);
  assert.equal(releases[2], daily.openedAt + 120_000);
  assert.ok(releases.every((at) => at < rehearsal.closesAt));
  assert.notDeepEqual(releasePlan({ ...daily, kind: 'test' }), releases);
});

test('moderator authorization requires trusted signed-in context and a post grant in this subreddit', async () => {
  let lookups = 0;
  const get = async (id: string, sub: string) => {
    lookups++;
    return sub === 'faultline' ? id === 't2_mod' ? ['posts'] : ['wiki'] : undefined;
  };
  assert.equal(await authorizePostManager(undefined, 'faultline', get), false);
  assert.equal(await authorizePostManager('t2_mod', undefined, get), false);
  assert.equal(lookups, 0);
  assert.equal(await authorizePostManager('t2_user', 'faultline', get), false);
  assert.equal(await authorizePostManager('t2_mod', 'other', get), false);
  assert.equal(await authorizePostManager('t2_mod', 'faultline', get), true);
});

test('move input rejects identity overrides, unknown records, duplicate proof and unconfirmed locks', () => {
  const verdict = { lie: 'A', answers: { event: 'yes' }, support: ['B', 'C'] };
  for (const invalid of [{ kind: 'share', userId: 't2_other' }, { kind: 'pin', id: 'F', enabled: true },
    { kind: 'lock', verdict, confirmed: false }, { kind: 'lock', confirmed: true, verdict: { ...verdict, support: ['B', 'B'] } }]) {
    assert.equal(moveSchema.safeParse(invalid).success, false);
  }
  assert.equal(moveSchema.safeParse({ kind: 'lock', confirmed: true, verdict }).success, true);
});
