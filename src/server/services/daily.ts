import { context, reddit, redis } from '@devvit/web/server';
import { findCase, productionCases } from '../cases/catalog';
import { dailyWindow, dayKey, refreshFutureVersions, selectDaily, type Calendar } from '../cases/engine';
import { createCasePost } from '../routes/cases';
import { archiveKey, matchesDailyPost, reconcileDailyPost, type ArchiveEntry } from './daily-posts';
import { atomic } from '../storage/transactions';

const calendarKey = 'faultline:v1:calendar';

export async function readArchive(now: number) {
  const entries = await redis.hGetAll(archiveKey);
  return Object.values(entries)
    .map((encoded) => JSON.parse(encoded) as ArchiveEntry)
    .filter((entry) => entry.closesAt <= now)
    .sort((left, right) => right.date.localeCompare(left.date));
}

export async function startDaily(now: number) {
  if (productionCases.length < 14) return { status: 'validated-pack-required' };
  const today = dayKey(now);
  const currentEnd = dailyWindow(today).closesAt;
  const start = currentEnd - now > 20 * 60_000 ? now : currentEnd;
  const calendar: Calendar = {
    start: dayKey(start),
    firstOpenedAt: start,
    cases: productionCases.map(({ brief }) => ({ id: brief.id, version: brief.version })),
  };
  await redis.set(calendarKey, JSON.stringify(calendar), { nx: true });
  await atomic(redis, [calendarKey], async () => {
    const raw = await redis.get(calendarKey);
    if (!raw) return { value: undefined };
    const existing: Calendar = JSON.parse(raw);
    const next = refreshFutureVersions(existing, calendar.cases, now);
    if (next === existing) return { value: undefined };
    return { value: undefined, async write(tx) { await tx.set(calendarKey, JSON.stringify(next)); } };
  });
  return reconcileDaily(now);
}

export async function reconcileDaily(now: number) {
  const raw = await redis.get(calendarKey);
  if (!raw) return { status: 'disabled' };
  const calendar: Calendar = JSON.parse(raw);
  const instance = selectDaily(calendar, now);
  if (!instance) return { status: dayKey(now) < calendar.start ? 'scheduled' : 'queue-exhausted' };
  const definition = findCase(instance.id, instance.version);
  const subreddit = context.subredditName;
  if (!definition || !subreddit) return { status: 'unavailable' };
  const title = definition.brief.title;
  return reconcileDailyPost(redis, instance, title, () => createCasePost(definition, instance), async () => {
    const candidates = await reddit.getNewPosts({ subredditName: subreddit, limit: 25 }).all();
    for (const candidate of candidates.filter((post) => post.title === `Faultline #${instance.number} | ${title}`)) {
      const metadata = await candidate.getPostData();
      if (matchesDailyPost(metadata?.faultline, instance)) return candidate.id;
    }
    return undefined;
  });
}
