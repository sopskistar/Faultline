import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, rename } from 'node:fs/promises';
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
const tutorialFolder = process.env.FAULTLINE_TUTORIAL_CAPTURES;
if (tutorialFolder) await mkdir(tutorialFolder, { recursive: true });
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
  const context = await browser.newContext({ reducedMotion: process.env.FAULTLINE_WALKTHROUGH ? 'no-preference' : 'reduce', viewport: { width: 1440, height: 1000 },
    ...(process.env.FAULTLINE_WALKTHROUGH ? { recordVideo: { dir: folder, size: { width: 1440, height: 1000 } } } : {}) });
  const page = await context.newPage();
  async function capture(name: string) {
    const old = page.viewportSize();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${folder}/${name}-390.png`, fullPage: true, animations: 'disabled' });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.screenshot({ path: `${folder}/${name}-1440.png`, fullPage: true, animations: 'disabled' });
    if (old) await page.setViewportSize(old);
  }
  async function tutorialShot(name: string, locator: ReturnType<typeof page.locator>) {
    if (!tutorialFolder) return;
    const redaction = name === 'review' ? '.verdict-receipt dd, .review-panel li { visibility: hidden; }'
      : name === 'verdict-requirements' ? '.choice input { visibility: hidden; }' : undefined;
    await locator.screenshot({ path: `${tutorialFolder}/${name}.png`, animations: 'disabled', style: redaction });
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

  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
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
  await page.getByRole('button', { name: 'How to play' }).click();
  const guide = page.getByRole('dialog', { name: 'How to play' });
  await guide.getByText('Open your private record', { exact: true }).waitFor();
  await capture('onboarding');
  await page.keyboard.press('Escape');
  await guide.waitFor({ state: 'hidden' });
  assert.ok(await page.getByRole('button', { name: 'How to play' }).evaluate((button) => button === document.activeElement));
  await page.getByRole('button', { name: 'How to play' }).click();
  await guide.getByRole('button', { name: 'Back to the case' }).click();
  await guide.waitFor({ state: 'hidden' });
  await capture('practice-briefing');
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
  await tutorialShot('private-a', page.locator('.record-sheet'));
  now += 80_000;
  await page.reload();
  await page.getByRole('button', { name: 'Evidence', exact: true }).click();
  assert.equal(await page.getByRole('button', { name: /Archive release/ }).count(), 4);
  await page.getByRole('button', { name: 'Share evidence' }).click();
  await tutorialShot('share-confirm', page.locator('.review-panel'));
  await page.getByRole('button', { name: 'Confirm share' }).click();
  await page.getByText('Your practice share', { exact: true }).waitFor();
  await tutorialShot('shared', page.locator('.record-index'));

  await page.reload();
  await page.getByRole('button', { name: 'Evidence', exact: true }).click();
  await page.getByRole('button', { name: /B Archive release/ }).click();
  await page.getByRole('button', { name: 'Pin to my board' }).click();
  await page.getByRole('button', { name: 'Unpin' }).waitFor();
  await page.getByRole('button', { name: 'My board' }).click();
  await capture('personal-board');
  await page.locator('.artifact-position').filter({ hasText: 'Indoor display receipt' }).click();
  assert.equal(await page.getByLabel('Second record').inputValue(), 'E');
  await page.locator('.artifact-position').filter({ hasText: 'Window three sensor strip' }).click();
  assert.equal(await page.getByLabel('First record').inputValue(), '');
  await page.getByLabel('First record').selectOption('B');
  await page.getByLabel('Second record').selectOption('E');
  await page.getByRole('button', { name: 'Link as possible contradiction' }).click();
  await page.getByText('Record B and record E').waitFor();
  assert.ok(await page.locator('.contradiction-path[aria-hidden="true"]').isVisible());
  await capture('contradiction-link');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: `${folder}/comparison-390.png`, fullPage: true, animations: 'disabled' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: `${folder}/comparison-1440.png`, fullPage: true, animations: 'disabled' });
  await page.setViewportSize({ width: 1100, height: 800 });
  await tutorialShot('compare', page.locator('.comparison'));
  await page.setViewportSize({ width: 1440, height: 1000 });

  await page.getByRole('button', { name: 'Verdict', exact: true }).click();
  await page.getByRole('radio', { name: /A · Caretaker/ }).check();
  await page.getByRole('radio', { name: /indoor exhibit/ }).check();
  await page.getByRole('checkbox', { name: /B · Window/ }).check();
  await page.getByText('Select at least one more supporting record to review your verdict.').waitFor();
  assert.ok(await page.getByRole('button', { name: 'Review verdict' }).isDisabled());
  await tutorialShot('verdict-requirements', page.locator('.case-body'));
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
  await page.setViewportSize({ width: 720, height: 800 });
  await tutorialShot('review', page.locator('.review-panel'));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: 'Lock final verdict' }).click();
  await page.getByRole('heading', { name: 'The reconstruction' }).waitFor();
  await page.getByRole('region', { name: 'Your verdict score' }).locator('strong span[aria-hidden="true"]').filter({ hasText: /^100$/ }).waitFor();
  await tutorialShot('score', page.getByRole('region', { name: 'Your verdict score' }));
  await page.getByText('Compare with your verdict').click();
  await page.getByText('Correct · Your answer:', { exact: false }).waitFor();
  await page.getByText('Compare with your verdict').click();
  assert.ok(await contrast('.contradiction', 'html') >= 4.5);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('heading', { name: 'Staff unclip L-9' }).waitFor();
  await tutorialShot('reconstruction', page.locator('.timeline-scene'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.timeline-scene').evaluate((scene) => getComputedStyle(scene).animationName), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const width of [1920, 1440, 1280, 768, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.getByRole('button', { name: 'Previous' }).click();
    const samples = await page.locator('.timeline-scene').evaluate((scene) => {
      const [animation] = scene.getAnimations();
      if (!animation || !animation.effect) throw Error('Reconstruction animation was unavailable.');
      animation.pause();
      const duration = Number(animation.effect.getComputedTiming().duration);
      return [0, duration / 2, duration - 1].map((at) => {
        animation.currentTime = at;
        return getComputedStyle(scene).opacity;
      });
    });
    assert.ok(Number(samples[0]) < Number(samples[1]) && Number(samples[1]) < Number(samples[2]));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole('button', { name: 'Next' }).click();
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Last scene' }).click();
  await page.getByRole('heading', { name: 'The alleged gust never occurred' }).waitFor();
  await page.getByRole('button', { name: 'Replay' }).click();
  await page.getByRole('heading', { name: 'The festival authorizes the move' }).waitFor();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('reveal');
  await page.getByRole('button', { name: 'Record C', exact: true }).click();
  await page.getByRole('heading', { name: /Pier booth contact sheet/ }).waitFor();
  await page.getByRole('button', { name: 'Profile', exact: true }).click();
  await page.getByRole('heading', { name: 'Observer' }).waitFor();
  await capture('profile');
  await tutorialShot('progress', page.locator('.case-body'));
  await page.getByRole('button', { name: 'Archive', exact: true }).click();
  await page.getByText('The Lantern at Window Three (fixture)', { exact: true }).waitFor();
  await capture('archive');
  await tutorialShot('history', page.locator('.case-body'));
  if (tutorialFolder) {
    const recording = await browser.newContext({
      viewport: { width: 880, height: 730 },
      recordVideo: { dir: tutorialFolder, size: { width: 880, height: 730 } },
    });
    const clip = await recording.newPage();
    await clip.route('**/api/case/state', async (route) => {
      await route.fulfill({ json: { state: await getView(store, position, 'fixture-local', now) } });
    });
    await clip.goto(url + '/game.html');
    const timeline = clip.getByRole('button', { name: 'Play timeline' });
    await timeline.scrollIntoViewIfNeeded();
    await timeline.click();
    await clip.getByRole('heading', { name: 'Staff unclip L-9' }).waitFor();
    await clip.getByRole('heading', { name: 'Your score' }).scrollIntoViewIfNeeded();
    await clip.waitForTimeout(1300);
    const video = clip.video();
    await recording.close();
    await video?.saveAs(`${tutorialFolder}/timeline.webm`);
    await video?.delete();
  }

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
  await page.getByText('Shared by another investigator', { exact: true }).waitFor();
  await capture('community-board');
  now = position.instance.closesAt - 30_000;
  const verdict = { lie: 'A', answers: { event: 'display' }, support: ['B', 'E'] };
  assert.equal(await applyMove(store, position, 'fixture-local', { kind: 'lock', verdict }, () => now), undefined);
  await page.reload();
  await page.getByRole('button', { name: 'Verdict', exact: true }).click();
  await page.getByRole('heading', { name: 'Verdict on file' }).waitFor();
  await capture('waiting');
  await page.setViewportSize({ width: 760, height: 820 });
  await tutorialShot('waiting', page.locator('.review-panel'));
  if (tutorialFolder) {
    await page.goto(url + '/splash.html');
    await page.getByRole('button', { name: 'Investigate' }).waitFor();
    await tutorialShot('launch', page.locator('.case-cover'));

    await page.goto(url + '/game.html');
    await page.getByRole('heading', { name: 'Incident briefing' }).waitFor();
    await tutorialShot('brief', page.locator('.case-body'));
    // Drive the same service with an independent fixture identity. Capture browser
    // output only. This does not create or impersonate any Reddit user.
    now = started + 65_000;
    const second = await browser.newPage({ viewport: {width: 760, height: 820} });
    await second.route('**/api/case/**', async (route) => {
      const secondUser = 'fixture-other';
      const action = new URL(route.request().url()).pathname.split('/').at(-1);
      if (action === 'join') await joinCase(store, position.postId, secondUser, position.instance, ids, () => now);
      if (action === 'move') await applyMove(store, position, secondUser, route.request().postDataJSON() as Move, () => now);
      await route.fulfill({ json: { state: await getView(store, position, secondUser, now) } });
    });
    position.postId = 't3_tutorial';
    position.instance = { ...position.instance, kind: 'test' };
    position.definition = definition;
    await page.goto(url + '/game.html');
    await page.getByRole('button', { name: 'Begin investigation' }).click();
    await page.getByText('Your private evidence', { exact: true }).waitFor();
    await second.goto(url + '/game.html');
    await second.getByRole('button', { name: 'Begin investigation' }).click();
    await second.getByRole('heading', { name: 'Window three sensor strip' }).waitFor();
    assert.equal(await second.getByRole('button', { name: /A Undiscovered/ }).count(), 1);
    await tutorialShot('private-a', page.locator('.record-sheet'));
    await tutorialShot('private-b', second.locator('.record-sheet'));
    await page.getByRole('button', { name: 'Share evidence' }).click();
    await tutorialShot('share-confirm', page.locator('.review-panel'));
    await page.getByRole('button', { name: 'Confirm share' }).click();
    await second.reload();
    await second.getByRole('button', { name: 'Evidence', exact: true }).click();
    await second.getByText('Shared by another investigator', { exact: true }).waitFor();
    await tutorialShot('receives-a', second.locator('.record-index'));
    await second.close();
  }
  assert.deepEqual(errors, []);
  if (process.env.FAULTLINE_WALKTHROUGH) {
    await page.close();
    await context.close();
    const recorded = await page.video()?.path();
    if (recorded) await rename(recorded, `${folder}/Faultline-local-gameplay-walkthrough.webm`);
  }
  console.log('Browser checks passed at nine widths. Practice share, archive access, pin, comparison, link, persistent draft, verdict and reconstruction passed using local service fixtures.');
} finally {
  await browser.close();
  server.close();
}
