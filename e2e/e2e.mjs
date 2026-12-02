import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const URL = 'http://localhost:4173/';
const SHOTS = process.argv[2] || '/tmp/e2e';
const VIDEO_DIR = process.argv[3] || '/tmp/e2e-video';

const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome' });
const ctx = await browser.newContext({
  viewport: { width: 1024, height: 768 },
  recordVideo: { dir: VIDEO_DIR, size: { width: 1024, height: 768 } },
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const pause = (ms = 700) => page.waitForTimeout(ms);
const log = (...a) => console.log('✓', ...a);

await page.goto(URL);
await page.evaluate(() => localStorage.clear());
await page.reload();
await pause(1200);
await page.screenshot({ path: `${SHOTS}/01-home-map.png` });
assert.equal(await page.locator('.level-card').count(), 10, 'all 10 levels on the map');
assert.equal(await page.locator('.level-card.locked').count(), 9, 'levels 2-10 locked on first run');
assert.equal(await page.locator('.level-card.coming').count(), 0, 'no coming-soon placeholders');
assert.equal(await page.getByText('敬请期待').count(), 0);
assert.equal(await page.locator('.island-node.locked').count(), 0, 'all five islands open');
log('home: level 1 open, 2-10 locked, five islands, no placeholders');

// Learn
await page.getByText('大小与身体').first().click();
await page.getByLabel('开始认字').click();
await pause(1500);
await page.getByLabel('听短句').click();
await pause(800);
await page.getByLabel('遮住大字，看图猜一猜').click();
await pause(900);
assert.equal(await page.locator('.big-hanzi').innerText(), '?');
await page.getByLabel('遮住大字，看图猜一猜').click();
await pause(600);
for (let i = 0; i < 4; i++) {
  await page.getByLabel('下一张').click();
  await pause(900);
  if (i === 1) await page.screenshot({ path: `${SHOTS}/02-learn-card.png` });
}
log('learn: 5 cards, eye toggle, sentence audio');

// Quiz: answer question 1 wrong, the rest right
await page.getByRole('button', { name: '闯一闯' }).click();
await pause(1200);
const types = new Set();
for (let q = 0; q < 8; q++) {
  types.add(await page.locator('.scene-card').getAttribute('data-qtype'));
  assert.equal(await page.locator('.opt').count(), 4);
  if (q === 0) {
    await page.locator('.opt:not([data-ok])').first().click();
    await pause(900);
    assert.equal(await page.locator('.relearn-overlay').count(), 1, 'relearn shown after wrong answer');
    assert.equal(await page.locator('.opt.reveal').count(), 1, 'correct answer highlighted');
    await page.screenshot({ path: `${SHOTS}/03-quiz-wrong-relearn.png` });
    await pause(1200);
    await page.getByLabel('下一题').click();
    await pause(900);
  } else {
    if (q === 2) await page.screenshot({ path: `${SHOTS}/03b-quiz-question.png` });
    const count = await page.locator('.page-count').innerText();
    await page.locator('.opt[data-ok]').click();
    // The next question comes once the praise line has finished playing.
    await page.waitForFunction((c) => document.querySelector('.reward-title') || document.querySelector('.page-count')?.textContent !== c, count, { timeout: 8000 });
    await pause(400);
  }
}
assert.equal(types.size, 3, 'all three question types appear');
log('quiz: 8 questions, one wrong with re-learn, types:', [...types].join(','));

// Reward
await page.waitForSelector('.reward-title');
await pause(900);
await page.screenshot({ path: `${SHOTS}/04a-blind-box-back.png` });
await page.locator('.flip-wrap').click();
await pause(1800);
const cardName = await page.locator('.reveal-info h2').innerText();
assert.ok(await page.locator('.new-note').count(), 'first clear gives a new card');
await page.screenshot({ path: `${SHOTS}/04-blind-box-reveal.png` });
log('blind box: got', cardName);
const stars = Number((await page.locator('.star-chip').innerText()).replace(/\D/g, ''));
assert.equal(stars, 7, '7 correct answers -> 7 stars');

// Codex
await page.getByText('去看图鉴').click();
await pause(1200);
assert.match(await page.locator('.owned-pill').innerText(), /1 \/ 24/);
assert.equal(await page.locator('.codex-cell.locked').count(), 23);
await page.locator('.codex-cell:not(.locked)').first().click();
await pause(1200);
await page.screenshot({ path: `${SHOTS}/05a-codex-zoom.png` });
await page.getByLabel('关闭').click();
await pause(500);
await page.screenshot({ path: `${SHOTS}/05-codex.png` });
log('codex: 1/24 owned, 23 "?" eggs, zoom works');

// Parent panel with gate
await page.getByLabel('家长', { exact: true }).click();
await pause(600);
const q = await page.locator('.gate p').innerText();
const [, a, b] = q.match(/(\d+) \+ (\d+)/);
await page.locator('.gate-btn', { hasText: new RegExp(`^${Number(a) + Number(b)}$`) }).click();
await pause(600);
await page.getByRole('button', { name: '系统语音' }).click();
await pause(600);
await page.screenshot({ path: `${SHOTS}/06-parent-panel.png` });
await page.locator('.modal').evaluate((m) => (m.scrollTop = m.scrollHeight));
await pause(800);
await page.screenshot({ path: `${SHOTS}/06b-parent-panel-bottom.png` });
await page.getByLabel('关闭').click();
log('parent panel: gate passed, voice -> system');

// Review station
await page.getByText('返回地图').click();
await pause(700);
assert.equal(await page.locator('.badge').innerText(), '1');
await page.getByText('错字复习站').click();
await pause(1000);
assert.equal(await page.locator('.review-cell').count(), 1);
await page.screenshot({ path: `${SHOTS}/07-review-station.png` });
log('review station lists the missed char');

// Reload persistence
await page.reload();
await pause(1200);
const statText = await page.locator('.stats').innerText();
assert.match(statText, /7[\s\S]*星星/);
assert.match(statText, /1\/10/);
assert.match(statText, /1\/24/);
assert.equal(await page.locator('.level-card.locked').count(), 8, 'level 2 unlocked after reload');
assert.equal(await page.locator('.voice-system').count(), 1, 'voice setting persisted');
await page.screenshot({ path: `${SHOTS}/08-after-reload.png` });
log('reload: stars, completion, cards, unlock and voice persisted');

// Resurfacing: level 2 learn starts with a review card of the missed char
await page.getByText('山水与森林').first().click();
await page.getByLabel('开始认字').click();
await pause(1200);
assert.equal(await page.locator('.egg.review').count(), 1, 'review card inserted');
assert.equal(await page.locator('.review-badge').count(), 1);
await page.screenshot({ path: `${SHOTS}/09-learn-resurfaced-mistake.png` });
log('level 2 learn opens with a resurfaced mistake card');
await page.getByText('返回地图').click();
await pause(800);

// Practice in the review station clears the mistake
await page.getByText('错字复习站').click();
await pause(800);
await page.getByRole('button', { name: '练一练 ▶' }).click();
await pause(1000);
await page.locator('.opt[data-ok]').click();
await pause(1800);
assert.equal(await page.locator('.empty-state').count(), 1, 'mistake cleared after review practice');
await page.screenshot({ path: `${SHOTS}/07b-review-cleared.png` });
log('review practice clears the mistake (+1 star)');
await page.getByText('回去闯关').click();
await pause(800);

await ctx.close();

// Phone pass (quiz + reward layout at 390px)
const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await phone.goto(URL);
await phone.evaluate(() => localStorage.setItem('dino-literacy-save', JSON.stringify({ version: 1, completedLevels: [1, 2], stars: 80, ownedCards: { trex: 1 } })));
await phone.reload();
await phone.waitForTimeout(800);
await phone.getByText('日月与天空').first().click();
await phone.getByLabel('开始认字').click();
for (let i = 0; i < 4; i++) { await phone.waitForTimeout(300); await phone.getByLabel('下一张').click(); }
await phone.getByRole('button', { name: '闯一闯' }).click();
await phone.waitForTimeout(900);
await phone.screenshot({ path: `${SHOTS}/10-phone-quiz.png` });
for (let i = 0; i < 8; i++) {
  const count = await phone.locator('.page-count').innerText();
  await phone.locator('.opt[data-ok]').click();
  await phone.waitForFunction((c) => document.querySelector('.reward-title') || document.querySelector('.page-count')?.textContent !== c, count, { timeout: 8000 });
  await phone.waitForTimeout(300);
}
await phone.locator('.flip-wrap').click();
await phone.waitForTimeout(1800);
await phone.screenshot({ path: `${SHOTS}/11-phone-reward.png`, fullPage: true });
// Extra draw with stars until a duplicate shows up
let dup = false;
for (let i = 0; i < 6 && !dup; i++) {
  await phone.getByText('再抽一张').click();
  await phone.waitForTimeout(300);
  await phone.locator('.flip-wrap').click();
  await phone.waitForTimeout(1500);
  dup = (await phone.locator('.dup-note').count()) > 0;
}
const overflow = await phone.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
assert.equal(overflow, false, 'no horizontal overflow at 390px');
log('phone: quiz + reward + extra draws ok, duplicate seen:', dup, ', no overflow');

console.log('errors:', errors.length ? errors : 'none');
await browser.close();
