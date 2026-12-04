import type { CaseInstance } from '../cases/engine.ts';
import { postKey } from './players.ts';

export const archiveKey = 'faultline:v1:archive';
export type ArchiveEntry = { date: string; title: string; postId: string; closesAt: number };
type Store = {
  get(key: string): Promise<string | undefined | null>;
  set(key: string, value: string, options?: { nx: boolean }): Promise<unknown>;
  hSet(key: string, fields: Record<string, string>): Promise<unknown>;
};

export function matchesDailyPost(data: unknown, target: CaseInstance) {
  return data !== null && typeof data === 'object' && !Array.isArray(data)
    && 'date' in data && data.date === target.date && 'id' in data && data.id === target.id
    && 'version' in data && data.version === target.version && 'number' in data && data.number === target.number
    && 'openedAt' in data && data.openedAt === target.openedAt && 'closesAt' in data && data.closesAt === target.closesAt
    && 'kind' in data && data.kind === 'daily';
}

export async function reconcileDailyPost(
  store: Store,
  target: CaseInstance,
  title: string,
  submit: () => Promise<string>,
  find: () => Promise<string | undefined>,
): Promise<{ status: 'open'; postId: string } | { status: 'pending-post-check' }> {
  const key = `faultline:v1:daily:${target.date}`;
  const reserved = await store.set(key, 'pending', { nx: true });
  let id: string | undefined;
  if (reserved === 'OK') {
    id = await submit();
  } else {
    const existing = await store.get(key);
    if (existing?.startsWith('t3_')) return { status: 'open', postId: existing };
    id = await find();
  }
  if (!id) return { status: 'pending-post-check' };
  const row: ArchiveEntry = { date: target.date, title, postId: id, closesAt: target.closesAt };
  await store.set(postKey(id), JSON.stringify(target));
  await store.hSet(archiveKey, { [target.date]: JSON.stringify(row) });
  await store.set(key, id);
  return { status: 'open', postId: id };
}
