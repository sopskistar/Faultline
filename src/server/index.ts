import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import type { UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';
import { readArchive, reconcileDaily, startDaily } from './services/daily';
import { createTrainingPost, game } from './routes/cases';
import type { PlaytestResponse } from '../shared/playtest';

const app = new Hono();
const markerTtlMs = 7 * 24 * 60 * 60 * 1000;

function markerKey() {
  const { postId, userId } = context;
  return postId && userId ? `faultline:v1:playtest:${postId}:${userId}` : undefined;
}

app.use('/api/*', async (c, next) => {
  c.header('Cache-Control', 'private, no-store');
  await next();
});

app.route('/api/case', game);

app.get('/api/playtest', async (c) => {
  if (!context.postId) {
    return c.json<PlaytestResponse>({ error: 'Open this playtest from its Reddit post.' }, 400);
  }

  const key = markerKey();
  if (!key) return c.json<PlaytestResponse>({ signedIn: false, saved: false });

  const saved = (await redis.get(key)) === 'saved';
  return c.json<PlaytestResponse>({ signedIn: true, saved });
});

app.post('/api/playtest', async (c) => {
  if (!context.postId) {
    return c.json<PlaytestResponse>({ error: 'Open this playtest from its Reddit post.' }, 400);
  }

  const key = markerKey();
  if (!key) {
    return c.json<PlaytestResponse>({ error: 'Sign in to Reddit to save your check-in.' }, 401);
  }

  await redis.set(key, 'saved', { nx: true, expiration: new Date(Date.now() + markerTtlMs) });
  return c.json<PlaytestResponse>({ signedIn: true, saved: true });
});

app.post('/internal/install', async (c) => {
  const { subredditName } = context;
  if (!subredditName) return c.json({ status: 'error', message: 'Subreddit context is missing.' }, 400);

  const installKey = 'faultline:v1:playtest:install-post';
  const reserved = await redis.set(installKey, 'pending', { nx: true });
  if (!reserved) return c.json({ status: 'success' });

  const post = await reddit.submitCustomPost({ title: 'Faultline · Playtest', entry: 'default' });
  await redis.set(installKey, post.id);
  console.info('Faultline playtest post created', { postId: post.id, subredditName });
  return c.json({ status: 'success' });
});

async function canManagePosts() {
  const { subredditName, userId } = context;
  if (!subredditName || !userId) return false;
  const user = await reddit.getUserById(userId);
  const permissions = await user?.getModPermissionsForSubreddit(subredditName);
  return permissions?.some((permission) => permission === 'all' || permission === 'posts') ?? false;
}

app.post('/internal/menu/post-create', async (c) => {
  if (!await canManagePosts()) {
    return c.json<UiResponse>({ showToast: 'Moderator post permissions are required.' }, 403);
  }
  const post = await reddit.submitCustomPost({ title: 'Faultline · Playtest', entry: 'default' });
  return c.json<UiResponse>({ navigateTo: `https://www.reddit.com/comments/${post.id.slice(3)}/` });
});

app.post('/internal/menu/case-create', async (c) => {
  if (!await canManagePosts()) {
    return c.json<UiResponse>({ showToast: 'Moderator post permissions are required.' }, 403);
  }
  const id = await createTrainingPost('test');
  console.info('Faultline collaboration test created', { postId: id });
  return c.json<UiResponse>({ navigateTo: `https://www.reddit.com/comments/${id.slice(3)}/` });
});

app.post('/internal/menu/practice-create', async (c) => {
  if (!await canManagePosts()) {
    return c.json<UiResponse>({ showToast: 'Moderator post permissions are required.' }, 403);
  }
  const id = await createTrainingPost('practice');
  console.info('Faultline practice post created', { postId: id });
  return c.json<UiResponse>({ navigateTo: `https://www.reddit.com/comments/${id.slice(3)}/` });
});

app.post('/internal/upgrade', async (c) => {
  if (context.subredditName?.toLowerCase() !== 'faultline_game_dev') return c.json({ status: 'success' });
  for (const kind of ['test', 'practice'] as const) {
    const key = `faultline:v1:dev-post:${kind}`;
    if (await redis.set(key, 'pending', { nx: true }) !== 'OK') continue;
    const id = await createTrainingPost(kind);
    await redis.set(key, id);
    console.info('Faultline development case created', { kind, postId: id });
  }
  const daily = await startDaily(Date.now());
  console.info('Faultline dev calendar reconciled', daily);
  try {
    const subreddit = await reddit.getCurrentSubreddit();
    console.info('Faultline test venue', { type: subreddit.type, members: subreddit.numberOfSubscribers });
  } catch {
    console.warn('Faultline could not verify test venue visibility.');
  }
  return c.json({ status: 'success' });
});

app.get('/api/archive', async (c) => c.json({ cases: await readArchive(Date.now()) }));

app.post('/internal/cron/daily', async (c) => {
  const result = await reconcileDaily(Date.now());
  console.info('Faultline scheduled reconciliation', result);
  return c.json({ ok: true });
});

app.post('/internal/menu/initialize', async (c) => {
  if (!await canManagePosts()) {
    return c.json<UiResponse>({ showToast: 'Moderator post permissions are required.' }, 403);
  }
  const result = await startDaily(Date.now());
  if ('postId' in result && result.postId) return c.json<UiResponse>({ navigateTo: `https://www.reddit.com/comments/${result.postId.slice(3)}/` });
  return c.json<UiResponse>({ showToast: `Faultline calendar: ${result.status}` });
});

app.onError((_error, c) => {
  console.error('Faultline playtest request failed', { method: c.req.method, path: c.req.path });
  if (c.req.path.startsWith('/internal/')) {
    return c.json<UiResponse>({ showToast: 'Reddit could not create the playtest. Try again.' }, 503);
  }
  return c.json<PlaytestResponse>({ error: 'The playtest is temporarily unavailable. Try again.' }, 503);
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
