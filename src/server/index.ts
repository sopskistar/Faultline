import { serve } from '@hono/node-server';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
import type { UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';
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

app.post('/internal/menu/post-create', async (c) => {
  const { subredditName, userId } = context;

  if (!subredditName || !userId) {
    return c.json<UiResponse>({ showToast: 'A signed-in subreddit moderator is required.' }, 403);
  }

  const user = await reddit.getUserById(userId);
  const permissions = await user?.getModPermissionsForSubreddit(subredditName);
  if (!permissions?.some((permission) => permission === 'all' || permission === 'posts')) {
    return c.json<UiResponse>({ showToast: 'Moderator post permissions are required.' }, 403);
  }

  const post = await reddit.submitCustomPost({ title: 'Faultline · Playtest', entry: 'default' });
  return c.json<UiResponse>({ navigateTo: `https://www.reddit.com/comments/${post.id.slice(3)}/` });
});

app.onError((_error, c) => {
  console.error('Faultline playtest request failed', { method: c.req.method, path: c.req.path });
  if (c.req.path.startsWith('/internal/')) {
    return c.json<UiResponse>({ showToast: 'Reddit could not create the playtest. Try again.' }, 503);
  }
  return c.json<PlaytestResponse>({ error: 'The playtest is temporarily unavailable. Try again.' }, 503);
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
