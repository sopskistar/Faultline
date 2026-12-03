import { context, reddit, redis } from '@devvit/web/server';
import { findCase, productionCases } from '../cases/catalog';
import { dailyWindow, dayKey, selectDaily, type Calendar } from '../cases/engine';
import { createCasePost } from '../routes/cases';
import { postKey } from './players';

const calendarKey = 'faultline:v1:calendar';
const archiveKey = 'faultline:v1:archive';

type ArchiveEntry = { date: string; title: string; postId: string; closesAt: number };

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
  const key = `faultline:v1:daily:${instance.date}`;
  const reservation = await redis.set(key, 'pending', { nx: true });
  const title = definition.brief.title;
  const finish = async (postId: string) => {
    const entry: ArchiveEntry = { date: instance.date, title, postId, closesAt: instance.closesAt };
    await redis.set(postKey(postId), JSON.stringify(instance));
    await redis.hSet(archiveKey, { [instance.date]: JSON.stringify(entry) });
    await redis.set(key, postId);
    return { status: 'open', postId };
  };
  if (reservation === 'OK') return finish(await createCasePost(definition, instance));

  const existing = await redis.get(key);
  if (existing?.startsWith('t3_')) return { status: 'open', postId: existing };
  // Reddit submission and Redis are separate services. A pending attempt can be
  // recovered by finding its trusted metadata, without issuing a duplicate submit.
  const candidates = await reddit.getNewPosts({ subredditName: subreddit, limit: 25 }).all();
  for (const candidate of candidates.filter((post) => post.title === `Faultline #${instance.number} | ${title}`)) {
    const metadata = await candidate.getPostData();
    const data = metadata?.faultline;
    if (data && typeof data === 'object' && !Array.isArray(data)
      && 'date' in data && data.date === instance.date && 'id' in data && data.id === instance.id
      && 'version' in data && data.version === instance.version && 'kind' in data && data.kind === 'daily') {
      return finish(candidate.id);
    }
  }
  return { status: 'pending-post-check' };
}
