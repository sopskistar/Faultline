import type { Store } from '../../src/server/services/players.ts';

export function memoryStore() {
  const strings = new Map<string, string>();
  const hashes = new Map<string, Record<string, string>>();
  const revisions = new Map<string, number>();
  function touch(key: string) { revisions.set(key, (revisions.get(key) ?? 0) + 1); }
  const lightweight = {
    async get(key: string) { return strings.get(key); },
    async hGet(key: string, field: string) { return hashes.get(key)?.[field]; },
    async hGetAll(key: string) { return hashes.get(key) ?? {}; },
    async watch(...keys: string[]) {
      const versions = keys.map((key) => revisions.get(key));
      const writes: (() => void)[] = [];
      return {
        async multi() {},
        async unwatch() {},
        async discard() { writes.length = 0; },
        async set(key: string, value: string) {
          writes.push(() => { strings.set(key, value); touch(key); });
        },
        async hSet(key: string, patch: Record<string, string>) {
          writes.push(() => { hashes.set(key, { ...hashes.get(key), ...patch }); touch(key); });
        },
        async exec() {
          if (keys.some((key, index) => revisions.get(key) !== versions[index])) return [];
          for (const write of writes) write();
          return writes.map(() => 'OK');
        },
      };
    },
  };
  // The fixture implements the exact capability subset exercised by the services.
  return lightweight as unknown as Store;
}
