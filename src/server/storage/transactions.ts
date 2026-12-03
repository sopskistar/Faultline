import type { redis } from '@devvit/web/server';

type Store = Pick<typeof redis, 'watch'>;
type Transaction = Awaited<ReturnType<Store['watch']>>;
type Plan<T> = { value: T; write?: (transaction: Transaction) => Promise<void> };

function isConflict(error: unknown) {
  return error instanceof Error && /watch|conflict|aborted/i.test(error.message);
}

export async function atomic<T>(store: Store, keys: string[], prepare: () => Promise<Plan<T>>) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const transaction = await store.watch(...keys);
    let stage: 'watch' | 'multi' | 'exec' = 'watch';
    try {
      const plan = await prepare();
      if (!plan.write) return plan.value;
      await transaction.multi();
      stage = 'multi';
      await plan.write(transaction);
      stage = 'exec';
      if ((await transaction.exec()).length > 0) return plan.value;
    } catch (error) {
      if (stage !== 'exec' || !isConflict(error)) throw error;
    } finally {
      if (stage === 'watch') await transaction.unwatch();
      if (stage === 'multi') await transaction.discard();
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 15 + Math.random() * 25 * (attempt + 1)));
  }
  throw Error('The storage transaction is busy.');
}
