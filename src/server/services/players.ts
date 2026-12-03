import type { redis } from '@devvit/web/server';
import type { Board, Score, Verdict } from '../../shared/case.ts';
import { balancedFragment, type CaseInstance } from '../cases/engine.ts';
import { atomic } from '../storage/transactions.ts';

export type Store = Pick<typeof redis, 'watch' | 'get' | 'hGet' | 'hGetAll'>;
export type Player = {
  assignment: string;
  joinedAt: number;
  kind: CaseInstance['kind'];
  date: string;
  closesAt: number;
  board: Board;
  draft?: Verdict;
  verdict?: Verdict;
  score?: Score;
  discovery?: true;
  practiceShared?: true;
};

export const playerKey = (userId: string) => `faultline:v1:player:${userId}`;
export const postKey = (postId: string) => `faultline:v1:post:${postId}`;
export const assignmentKey = (postId: string) => `${postKey(postId)}:assignment`;

export async function readPlayer(store: Store, postId: string, userId: string): Promise<Player | undefined> {
  const row = await store.hGet(playerKey(userId), postId);
  return row ? JSON.parse(row) as Player : undefined;
}

export async function joinCase(store: Store, postId: string, userId: string, instance: CaseInstance, ids: string[], now: () => number) {
  const userKey = playerKey(userId);
  const countsKey = assignmentKey(postId);
  const existing = await readPlayer(store, postId, userId);
  if (existing) return existing;

  return atomic(store, [userKey, countsKey], async () => {
    const prior = await readPlayer(store, postId, userId);
    if (prior) return { value: prior };

    const joinedAt = now();
    if (instance.kind !== 'practice' && joinedAt >= instance.closesAt) return { value: undefined };

    const encoded = await store.get(countsKey);
    const counts: Record<string, number> = encoded ? JSON.parse(encoded) : {};
    const assignment = balancedFragment(ids, counts);
    counts[assignment] = (counts[assignment] ?? 0) + 1;
    const player: Player = {
      assignment,
      joinedAt,
      kind: instance.kind,
      date: instance.date,
      closesAt: instance.closesAt,
      board: { pins: [], suspects: [], links: [] },
    };
    return {
      value: player,
      async write(tx) {
        await tx.set(countsKey, JSON.stringify(counts));
        await tx.hSet(userKey, { [postId]: JSON.stringify(player) });
      },
    };
  });
}
