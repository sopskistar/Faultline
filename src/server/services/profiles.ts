import type { Profile } from '../../shared/case.ts';
import { dailyWindow, dayKey, DAY_MS } from '../cases/engine.ts';
import { playerKey, type Player, type Store } from './players.ts';

export const ranks = [
  { title: 'Observer', completed: 0, points: 0 },
  { title: 'Investigator', completed: 1, points: 0 },
  { title: 'Analyst', completed: 3, points: 180 },
  { title: 'Casebreaker', completed: 7, points: 500 },
  { title: 'Master Investigator', completed: 12, points: 900 },
] as const;

export function summarizeProfile(records: Player[], now: number): Profile {
  const daily = records.filter((player) => player.kind === 'daily');
  const history = daily.filter((player) => player.verdict && player.closesAt <= now)
    .sort((left, right) => left.date.localeCompare(right.date));
  const points = history.reduce((total, row) => total + (row.score?.total ?? 0), 0);
  const dates = [...new Set(daily.filter((row) => row.verdict).map((row) => row.date))].sort();
  let run = 0;
  let longest = 0;
  let previous = -Infinity;
  for (const date of dates) {
    const start = dailyWindow(date).openedAt;
    run = start === previous + DAY_MS ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = start;
  }
  const today = dailyWindow(dayKey(now)).openedAt;
  return {
    points,
    completed: history.length,
    solved: history.filter((player) => player.score?.lie === 40 && player.score.reconstruction === 40).length,
    current: previous >= today - DAY_MS ? run : 0,
    longest,
    discoveries: daily.filter((player) => player.discovery).length,
    rank: ranks.findLast((level) => history.length >= level.completed && points >= level.points)?.title ?? 'Observer',
  };
}

export async function getProfile(store: Store, userId: string, now: number) {
  const entries = await store.hGetAll(playerKey(userId));
  return summarizeProfile(Object.values(entries).map((item) => JSON.parse(item) as Player), now);
}
