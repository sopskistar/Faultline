import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { memoryStore } from './fixtures/store.ts';
import { caseSchema } from '../src/server/cases/schema.ts';
import { applyMove, getView } from '../src/server/services/game.ts';
import { joinCase, readPlayer } from '../src/server/services/players.ts';
import { summarizeProfile } from '../src/server/services/profiles.ts';
import { dailyWindow, type CaseInstance } from '../src/server/cases/engine.ts';

const definition = caseSchema.parse(JSON.parse(readFileSync('src/server/cases/public/practice.json', 'utf8')));
const day = '2026-12-03';
const instance: CaseInstance = { ...dailyWindow(day), id: definition.brief.id, version: 1, kind: 'daily', date: day, number: 1 };
const position = { definition, instance, postId: 't3_testing' };
const ids = definition.evidence.map((record) => record.id);
const now = () => instance.openedAt + 60_000;


test('concurrent joins assign five distinct records and same-user requests cannot reroll', async () => {
  const store = memoryStore();
  const players = await Promise.all(['u1','u2','u3','u4','u5','u1'].map(
    (id) => joinCase(store, position.postId, id, instance, ids, now),
  ));
  assert.equal(new Set(players.slice(0, 5).map((player) => player?.assignment)).size, 5);
  assert.deepEqual(players[0], players[5]);
  assert.deepEqual(players[0], await joinCase(store, position.postId, 'u1', instance, ids, now));
});

test('private records and board changes stay scoped, with genuine unique shares and archive fallback', async () => {
  const store = memoryStore();
  const first = await joinCase(store, position.postId, 'u1', instance, ids, now);
  const second = await joinCase(store, position.postId, 'u2', instance, ids, now);
  assert.ok(first && second && first.assignment !== second.assignment);
  const anonymous = await getView(store, position, undefined, now());
  assert.equal(anonymous.evidence.filter((record) => record.record).length, 0);
  const before = await getView(store, position, 'u2', now());
  assert.equal(before.evidence.find((record) => record.id === first.assignment)?.source, 'locked');
  assert.equal('reveal' in before, false);
  assert.ok(!JSON.stringify(before).includes(definition.solution.explanation));
  const pin = { kind: 'pin' as const, id: first.assignment, enabled: true };
  assert.equal(await applyMove(store, position, 'u2', pin, now), 'Choose distinct, available evidence.');
  assert.equal(await applyMove(store, position, 'u1', pin, now), undefined);
  assert.deepEqual((await readPlayer(store, position.postId, 'u2'))?.board.pins, []);
  await Promise.all([1, 2, 3].map(() => applyMove(store, position, 'u1', { kind: 'share' }, now)));
  const after = await getView(store, position, 'u2', now());
  assert.equal(after.sharedCount, 1);
  assert.equal(after.evidence.find((record) => record.id === first.assignment)?.source, 'shared');
  assert.equal((await getView(store, position, 'u2', instance.closesAt - 1000)).evidence.every((record) => record.record), true);
});

test('a locked verdict is immutable, invisible until closing, and counted once', async () => {
  const store = memoryStore();
  const beforeClose = () => instance.closesAt - 1000;
  await joinCase(store, position.postId, 'u1', instance, ids, beforeClose);
  const verdict = { lie: 'A', answers: { event: 'display' }, support: ['B', 'E'] };
  assert.equal(await applyMove(store, position, 'u1', { kind: 'draft', verdict }, beforeClose), undefined);
  const locks = await Promise.all([1, 2, 3].map(() => applyMove(store, position, 'u1', { kind: 'lock', verdict }, beforeClose)));
  assert.deepEqual(locks, [undefined, undefined, undefined]);
  assert.equal(await applyMove(store, position, 'u1', { kind: 'lock', verdict: { ...verdict, lie: 'C' } }, beforeClose), 'This verdict is already locked.');
  const visible = await getView(store, position, 'u1', beforeClose());
  assert.equal(visible.locked, true);
  assert.equal(visible.reveal, undefined);
  const final = await getView(store, position, 'u1', instance.closesAt);
  assert.equal(final.reveal?.score?.total, 100);
  assert.equal(final.reveal?.answers?.[0]?.matched, true);
  assert.deepEqual(final.reveal?.support?.selected, ['B', 'E']);
  assert.equal((await getView(store, position, 'other', instance.closesAt)).reveal?.answers, undefined);
  assert.deepEqual(final.reveal?.aggregate, { verdicts: 1, solved: 1 });
  assert.equal(await joinCase(store, position.postId, 'late', instance, ids, () => instance.closesAt), undefined);
});

test('practice shares and immediate reveal are isolated per player', async () => {
  const store = memoryStore();
  const practice = { ...position, instance: { ...instance, kind: 'practice' as const } };
  const at = () => now() + 80_000;
  await joinCase(store, position.postId, 'u1', practice.instance, ids, now);
  await joinCase(store, position.postId, 'u2', practice.instance, ids, now);
  const late = await getView(store, practice, 'u1', at());
  assert.equal(late.evidence.find(({ id }) => id === late.assignment)?.source, 'private');
  assert.equal(late.archiveCount, 4);
  assert.equal(late.sharedCount, 0);
  assert.equal(await applyMove(store, practice, 'u1', { kind: 'share' }, at), undefined);
  assert.equal(await applyMove(store, practice, 'u1', { kind: 'share' }, at), undefined);
  assert.equal((await getView(store, practice, 'u1', at())).sharedCount, 1);
  const verdict = { lie: 'A', answers: { event: 'display' }, support: ['D', 'E'] };
  assert.equal(await applyMove(store, practice, 'u1', { kind: 'lock', verdict }, at), undefined);
  assert.equal((await getView(store, practice, 'u1', at())).reveal?.score?.total, 100);
  const other = await getView(store, practice, 'u2', at());
  assert.equal(other.sharedCount, 0);
  assert.equal(other.reveal, undefined);
  assert.equal(other.evidence.find(({ id }) => id === other.assignment)?.source, 'private');
  const player = await readPlayer(store, position.postId, 'u1');
  assert.ok(player);
  assert.equal(summarizeProfile([player], at()).completed, 0);
});

test('profile grants streak for any locked daily verdict and gates points on reveal', async () => {
  const store = memoryStore();
  const at = () => instance.closesAt - 1000;
  await joinCase(store, position.postId, 'u1', instance, ids, at);
  const verdict = { lie: 'C', answers: { event: 'water' }, support: ['B', 'D'] };
  await applyMove(store, position, 'u1', { kind: 'lock', verdict }, at);
  const player = await readPlayer(store, position.postId, 'u1');
  assert.ok(player);
  const open = summarizeProfile([player], at());
  assert.equal(open.current, 1);
  assert.equal(open.completed, 0);
  const revealed = summarizeProfile([player], instance.closesAt);
  assert.equal(revealed.completed, 1);
  assert.equal(revealed.solved, 0);
  assert.equal(revealed.rank, 'Investigator');
});

test('rank thresholds and interrupted participation streaks are calculated from closed daily verdicts', () => {
  function fixture(dayOffset: number, total = 100) {
    const openedAt = instance.openedAt + dayOffset * 86_400_000;
    const date = new Date(openedAt).toISOString().slice(0,10);
    return {
      assignment: 'A',
      joinedAt: openedAt,
      date,
      kind: 'daily' as const,
      closesAt: openedAt + 86_400_000,
      board: { pins: [], suspects: [], links: [] },
      verdict: { lie: 'A', answers: { event: 'display' }, support: ['B', 'E'] },
      score: { lie: 40, reconstruction: 40, support: 20, total },
    };
  }

  const closed = Array.from({ length: 12 }, (_, dayOffset) => fixture(dayOffset));
  const deadline = (offset: number) => instance.openedAt + offset * 86_400_000;
  assert.equal(summarizeProfile([], deadline(1)).rank, 'Observer');
  assert.equal(summarizeProfile(closed.slice(0, 1), deadline(1)).rank, 'Investigator');
  assert.equal(summarizeProfile(closed.slice(0, 3), deadline(3)).rank, 'Analyst');
  assert.equal(summarizeProfile(closed.slice(0, 7), deadline(7)).rank, 'Casebreaker');
  assert.equal(summarizeProfile(closed, deadline(12)).rank, 'Master Investigator');
  assert.equal(summarizeProfile([fixture(0), fixture(1), fixture(3)], deadline(4)).longest, 2);
  assert.equal(summarizeProfile([fixture(0), fixture(1), fixture(3)], deadline(5)).current, 0);
  assert.equal(summarizeProfile([fixture(0, 45), fixture(1, 45), fixture(2, 45)], deadline(3)).rank, 'Investigator');
});

test('an already joined player cannot lock a daily verdict at the reveal boundary', async () => {
  const store = memoryStore();
  await joinCase(store, position.postId, 'u1', instance, ids, now);
  const verdict = { lie: 'A', answers: { event: 'display' }, support: ['B', 'E'] };
  const result = await applyMove(store, position, 'u1', { kind: 'lock', verdict }, () => instance.closesAt);
  assert.equal(result, 'This case has closed.');
  const state = await getView(store, position, 'u1', instance.closesAt);
  assert.equal(state.reveal?.aggregate?.verdicts, 0);
  assert.equal(state.reveal?.score, undefined);
});
