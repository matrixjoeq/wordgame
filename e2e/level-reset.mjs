import { chromium } from 'playwright';
import assert from 'node:assert/strict';

// node e2e/level-reset.mjs <screenshot dir>
const URL = 'http://localhost:4173/';
const SHOTS = process.argv[2] || '/tmp/e2e';
const KEY = 'dino-literacy-save';

const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
const pause = (ms = 700) => page.waitForTimeout(ms);
const log = (...a) => console.log('✓', ...a);
const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);

await page.goto(URL);
// An old-format save: no learnedLevels/totalDraws fields, plain counts.
await page.evaluate(
  (k) =>
    localStorage.setItem(
      k,
      JSON.stringify({ version: 1, completedLevels: [1, 2, 3], knownChars: ['da'], stars: 25, ownedCards: { trex: 1, trike: 3, stego: 2 } }),
    ),
  KEY,
);
await page.reload();
await pause(1000);
assert.equal(await page.locator('.level-card.locked').count(), 6, 'old save loads with levels 1-4 open');

await page.getByLabel('家长', { exact: true }).click();
await pause(400);
const q = await page.locator('.gate p').innerText();
const [, a, b] = q.match(/(\d+) \+ (\d+)/);
await page.locator('.gate-btn', { hasText: new RegExp(`^${Number(a) + Number(b)}$`) }).click();
await pause(400);
const section = page.locator('section', { has: page.getByText('演示与数据') });
await section.scrollIntoViewIfNeeded();
await pause(300);
await section.screenshot({ path: `${SHOTS}/parent-panel.png` });
await page.getByRole('button', { name: '仅重置关卡' }).click();
await pause(300);
await section.screenshot({ path: `${SHOTS}/parent-panel-confirm.png` });
await page.getByRole('button', { name: '确定重置关卡' }).click();
await pause(500);

const s = await read();
assert.deepEqual(s.completedLevels, []);
assert.deepEqual(s.ownedCards, { trex: 1, trike: 3, stego: 2 });
assert.equal(s.stars, 25);
assert.deepEqual(s.knownChars, ['da']);
assert.equal(await page.locator('.level-card.locked').count(), 9, 'only level 1 open after level reset');
log('level-only reset: levels relocked, cards/stars/known chars kept');

// Replay level 1: it counts as a first clear again and still flips a new card.
await page.getByText('大小与身体').first().click();
await page.getByLabel('开始认字').click();
for (let i = 0; i < 4; i++) {
  await pause(250);
  await page.getByLabel('下一张').click();
}
await page.getByRole('button', { name: '闯一闯' }).click();
for (let i = 0; i < 8; i++) {
  await pause(700);
  await page.locator('.opt[data-ok]').click();
  await pause(900);
}
await page.locator('.flip-wrap').click();
await pause(2600);
assert.equal(await page.locator('.new-note').count(), 1, 'replayed first clear gives a new card');
const after = await read();
assert.equal(Object.keys(after.ownedCards).length, 4);
assert.ok(after.completedLevels.includes(1));
log('replayed level 1: first-clear draw gave a new card');

await page.getByRole('button', { name: '去看图鉴' }).click();
await pause(900);
assert.equal(await page.locator('.cell-label', { hasText: '× 3' }).count(), 1, 'trike shows × 3');
assert.equal(await page.locator('.cell-label', { hasText: '× 2' }).count(), 1, 'stego shows × 2');
assert.equal(await page.locator('.cell-label .card-count').count(), 2, 'single copies show no count');
await page.evaluate(() => window.scrollTo({ top: 0 }));
await pause(300);
await page.screenshot({ path: `${SHOTS}/codex-count.png` });
log('codex: × N next to duplicated card names');

console.log('errors:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exit(1);
