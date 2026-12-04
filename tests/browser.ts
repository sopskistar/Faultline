import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';
import type { CaseInstance } from '../src/server/cases/engine.ts';
import { caseSchema } from '../src/server/cases/schema.ts';
import { applyMove, getView, type Move } from '../src/server/services/game.ts';
import { getProfile } from '../src/server/services/profiles.ts';
import { joinCase } from '../src/server/services/players.ts';
import { memoryStore } from './fixtures/store.ts';

const definition = caseSchema.parse(JSON.parse(await readFile('src/server/cases/public/practice.json', 'utf8')));
const folder = resolve(process.env.FAULTLINE_SCREENSHOTS ?? '/tmp/faultline-browser');
await mkdir(folder, { recursive: true });
const assets = resolve(process.env.FAULTLINE_CLIENT_DIR ?? 'dist/client');
const mime: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp',
};
const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const file = resolve(assets, `.${url.pathname}`);
  if (!file.startsWith(`${assets}/`) || !mime[extname(file)]) {
    response.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)] }).end(content);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
const address = server.address();
assert.ok(address && typeof address !== 'string');
const url = `http://127.0.0.1:${address.port}`;
const started = Date.parse('2026-12-03T08:30:00Z');
let now = started;
const instance: CaseInstance = { id: definition.brief.id, version: 1, kind: 'practice', openedAt: started, closesAt: 0, date: '2026-12-03', number: 0 };
const store = memoryStore();
const position = { definition, instance, postId: 't3_local' };
const ids = definition.evidence.map((record) => record.id);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  async function capture(name: string) {
    const old = page.viewportSize();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${folder}/${name}-390.png`, fullPage: true });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.screenshot({ path: `${folder}/${name}-1440.png`, fullPage: true });
    if (old) await page.setViewportSize(old);
  }
  let rejectJoin = false;
  await page.route('**/api/archive', (route) => route.fulfill({ json: { cases: [
    { date: '2026-12-02', title: 'The Lantern at Window Three (fixture)', postId: 't3_local' },
  ] } }));
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/api/case/**', async (route) => {
    const user = 'fixture-local';
    const action = new URL(route.request().url()).pathname.split('/').at(-1);
    if (action === 'profile') {
      await route.fulfill({ json: { profile: await getProfile(store, user, now) } });
      return;
    }
    if (action === 'join' && rejectJoin) {
      await route.fulfill({ status: 503, json: { error: 'Fixture: Reddit could not join.' } });
      return;
    }
    if (action === 'join') await joinCase(store, position.postId, user, position.instance, ids, () => now);
    if (action === 'move') {
      const move: Move = route.request().postDataJSON();
      const error = await applyMove(store, position, user, move, () => now);
      if (error) { await route.fulfill({ status: 409, json: { error } }); return; }
    }
    await route.fulfill({ json: { state: await getView(store, position, user, now) } });
  });
  async function contrast(textSelector: string, backgroundSelector: string) {
    await page.locator(textSelector).first().waitFor({ state: "visible" });
    return page.evaluate(({ textSelector, backgroundSelector }) => {
      function luminance(rgb: string) {
        const components = rgb.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [];
        return [0.2126, 0.7152, 0.0722].reduce((total, weight, i) => {
          const s = (components[i] ?? 0) / 255;
          return total + weight * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4);
        }, 0);
      }
      const text = document.querySelector(textSelector);
      const surface = document.querySelector(backgroundSelector);
      if (!text || !surface) throw Error('Contrast target missing');
      const values = [luminance(getComputedStyle(text).color), luminance(getComputedStyle(surface).backgroundColor)];
      return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
    }, { textSelector, backgroundSelector });
  }

  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 320 });
    await page.goto(url + '/splash.html');
    await page.getByRole('heading', { name: definition.brief.title }).waitFor();
    await page.keyboard.press('Tab');
    assert.ok(await page.getByRole('button', { name: 'Investigate' }).evaluate((button) => button === document.activeElement));
    const bounds = await page.evaluate(() => ({
      width: innerWidth, height: innerHeight,
      scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight,
      cover: document.querySelector('.case-cover')?.getBoundingClientRect().height,
    }));
    if (bounds.scrollWidth > bounds.width || bounds.scrollHeight > bounds.height) {
      await page.screenshot({ path: `${folder}/overflow-${width}.png`, fullPage: true });
      assert.fail(`Inline overflow: ${JSON.stringify(bounds)}`);
    }
    if ([390, 768, 1440].includes(width)) await page.screenshot({ path: `${folder}/launch-${width}.png` });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url + '/game.html');
  assert.ok(await contrast('.case-header p', '.case-header') >= 4.5);
  await capture('onboarding');
  rejectJoin = true;
  await page.getByRole('button', { name: 'Begin investigation' }).click();
  await page.getByRole('alert').waitFor();
  assert.ok(await page.getByRole('heading', { name: 'Incident briefing' }).isVisible());
  await capture('join-error');
  rejectJoin = false;
  await page.getByRole('button', { name: 'Begin investigation' }).click();
  await page.getByText('Your private evidence').waitFor();
  assert.equal(await page.getByRole('button', { name: /Undiscovered/ }).count(), 4);
  assert.ok(await contrast('.record-tab:disabled span', '.record-tab:disabled') >= 4.5);
  assert.ok(await contrast('.record-sheet li', '.record-sheet') >= 4.5);
  await capture('private-evidence');
  await page.getByRole('button', { name: 'Share evidence' }).click();
  await page.getByRole('button', { name: 'Confirm share' }).click();
  await page.getByText('Practice share', { exact: true }).waitFor();

  now += 80_000;
  await page.reload();
  await page.getByRole('button', { name: 'Evidence', exact: true }).click();
  await page.getByRole('button', { name: /B Archive release/ }).click();
  await page.getByRole('button', { name: 'Pin to my board' }).click();
  await page.getByRole('button', { name: 'Unpin' }).waitFor();
  await page.getByRole('button', { name: 'My board' }).click();
  await capture('personal-board');
  await page.getByLabel('First record').selectOption('B');
  await page.getByLabel('Second record').selectOption('E');
  await page.getByRole('button', { name: 'Link as possible contradiction' }).click();
  await page.getByText('Record B and record E').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: `${folder}/comparison-390.png`, fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: `${folder}/comparison-1440.png`, fullPage: true });

  await page.getByRole('button', { name: 'Verdict', exact: true }).click();
  await page.getByRole('radio', { name: /A · Caretaker/ }).check();
  await page.getByRole('radio', { name: /indoor exhibit/ }).check();
  await page.getByRole('checkbox', { name: /B · Window/ }).check();
  await page.getByRole('checkbox', { name: /E · Indoor/ }).check();
  await Promise.all([
    page.waitForResponse((response) => response.url().endsWith('/api/case/move') && response.ok()),
    page.getByRole('button', { name: 'Save draft' }).click(),
  ]);
  await page.reload();
  await page.getByRole('button', { name: 'Verdict', exact: true }).click();
  assert.ok(await page.getByRole('radio', { name: /indoor exhibit/ }).isChecked());
  await page.getByRole('button', { name: 'Review verdict' }).click();
  await capture('verdict');
  await page.getByRole('button', { name: 'Lock final verdict' }).click();
  await page.getByRole('heading', { name: 'The reconstruction' }).waitFor();
  await page.getByText('100 / 100').waitFor();
  assert.ok(await contrast('.contradiction', 'html') >= 4.5);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('heading', { name: 'Staff unclip L-9' }).waitFor();
  assert.equal(await page.locator('.timeline-scene').evaluate((scene) => getComputedStyle(scene).animationName), 'none');
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('reveal');
  await page.getByRole('button', { name: 'Record C', exact: true }).click();
  await page.getByRole('heading', { name: /Pier booth contact sheet/ }).waitFor();
  await page.getByRole('button', { name: 'Profile', exact: true }).click();
  await page.getByRole('heading', { name: 'Observer' }).waitFor();
  await capture('profile');
  await page.getByRole('button', { name: 'Archive', exact: true }).click();
  await page.getByText('The Lantern at Window Three (fixture)', { exact: true }).waitFor();
  await capture('archive');

  // Use the public practice text in a separate daily-mode fixture, with a genuine
  // second service record, to capture the pre-reveal waiting and shared states.
  position.postId = 't3_dailyfixture';
  position.instance = { ...instance, kind: 'daily', number: 1, closesAt: started + 86_400_000 };
  position.definition = { ...definition, brief: { ...definition.brief, theme: 'museum', title: 'Faultline review case' } };
  await page.goto(url + '/game.html');
  await page.getByRole('heading', { name: 'Incident briefing' }).waitFor();
  await capture('daily-overview');
  await page.getByRole('button', { name: 'Begin investigation' }).click();
  await page.getByText('Your private evidence').waitFor();
  await joinCase(store, position.postId, 'fixture-other', position.instance, ids, () => now);
  await applyMove(store, position, 'fixture-other', { kind: 'share' }, () => now);
  await page.reload();
  await page.getByRole('button', { name: 'Evidence', exact: true }).click();
  await page.getByText('Community discovery', { exact: true }).waitFor();
  await capture('community-board');
  now = position.instance.closesAt - 30_000;
  const verdict = { lie: 'A', answers: { event: 'display' }, support: ['B', 'E'] };
  assert.equal(await applyMove(store, position, 'fixture-local', { kind: 'lock', verdict }, () => now), undefined);
  await page.reload();
  await page.getByRole('button', { name: 'Verdict', exact: true }).click();
  await page.getByRole('heading', { name: 'Verdict on file' }).waitFor();
  await capture('waiting');
  assert.deepEqual(errors, []);
  console.log('Browser checks passed at seven widths. Practice share, archive access, pin, comparison, link, persistent draft, verdict and reconstruction passed using local service fixtures.');
} finally {
  await browser.close();
  server.close();
}
