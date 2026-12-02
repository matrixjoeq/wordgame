// Plays the island 3-5 levels in a real browser: normal unlock order, learn cards with recorded voice,
// an 8-question quiz with no repeated question, the first-clear reward, and the level-10 finale.
// Usage: npm run build && npx vite preview --port 4173 & node e2e/new-levels.mjs [shots-dir] [video-dir]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';

const URL = process.env.URL || 'http://localhost:4173/';
const SHOTS = process.argv[2] || '/tmp/new-levels';
const VIDEO_DIR = process.argv[3];
mkdirSync(SHOTS, { recursive: true });
const log = (...a) => console.log('✓', ...a);

const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome' });
const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, ...(VIDEO_DIR ? { recordVideo: { dir: VIDEO_DIR, size: { width: 1024, height: 768 } } } : {}) });
const page = await ctx.newPage();
const errors = [];
const audio = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('response', (r) => r.url().includes('/audio/') && audio.push({ file: r.url().split('/audio/')[1], status: r.status() }));
const pause = (ms = 600) => page.waitForTimeout(ms);
const save = (s) => page.evaluate((s) => localStorage.setItem('dino-literacy-save', JSON.stringify({ version: 1, ...s })), s);

async function playLevel(id, title, shotPrefix) {
  await page.getByText(title).first().click();
  await page.getByLabel('开始认字').click();
  await pause(1200);
  const learned = [];
  for (let i = 0; i < 5; i++) {
    learned.push(await page.locator('.big-hanzi').innerText());
    if (i === 0) await page.screenshot({ path: `${SHOTS}/${shotPrefix}-learn.png` });
    if (i < 4) { await page.getByLabel('下一张').click(); await pause(700); }
  }
  await page.getByRole('button', { name: '闯一闯' }).click();
  await pause(1200);
  const asked = [];
  for (let q = 0; q < 8; q++) {
    const type = await page.locator('.scene-card').getAttribute('data-qtype');
    const answer = await page.locator('.opt[data-ok]').innerText();
    const options = await page.locator('.opt').allInnerTexts();
    assert.equal(options.length, 4);
    options.forEach((o) => assert.ok(learned.includes(o), `option ${o} is from level ${id}`));
    asked.push(`${answer}|${type}`);
    if (type === 'see_image' && !asked.slice(0, -1).some((a) => a.endsWith('see_image'))) await page.screenshot({ path: `${SHOTS}/${shotPrefix}-quiz-picture.png` });
    const count = await page.locator('.page-count').innerText();
    await page.locator('.opt[data-ok]').click();
    await page.waitForFunction((c) => document.querySelector('.reward-title') || document.querySelector('.page-count')?.textContent !== c, count, { timeout: 8000 });
    await pause(300);
  }
  assert.equal(new Set(asked).size, 8, `no repeated question in level ${id}: ${asked}`);
  assert.deepEqual(new Set(asked.map((a) => a.split('|')[0])), new Set(learned), 'every character asked');
  await page.waitForSelector('.reward-title');
  await pause(800);
  await page.locator('.flip-wrap').click();
  await pause(1800);
  await page.screenshot({ path: `${SHOTS}/${shotPrefix}-reward.png` });
  return { learned, asked };
}

// Normal progression: after level 4 the next level is 5 on 火山湾, and 6 is still locked.
await page.goto(URL);
await save({ completedLevels: [1, 2, 3, 4], ownedCards: { trex: 1, trike: 1, stego: 1, brachio: 1 }, stars: 30 });
await page.reload();
await pause(900);
assert.equal(await page.locator('.level-card.next .lv-title').innerText(), '从头到脚');
assert.equal(await page.locator('.level-card.locked').count(), 5, 'levels 6-10 locked');
for (const name of ['火山湾', '冰雪海岸', '星空草原']) assert.ok(await page.locator('.island-name', { hasText: name }).count());
await page.locator('.island-group').nth(2).screenshot({ path: `${SHOTS}/00-island-3.png` });
log('progression: level 5 is next after level 4; islands 火山湾 / 冰雪海岸 / 星空草原 open');

const l5 = await playLevel(5, '从头到脚', '05');
assert.deepEqual(l5.learned, ['头', '耳', '牙', '足', '心']);
assert.ok(await page.locator('.new-note').count(), 'first clear gives a new card');
log('level 5 played:', l5.asked.join(' '));
await page.getByText('下一关').click();
await pause(1200);
assert.equal(await page.locator('.story-page .story-char').first().innerText(), '雨', '下一关 opens the level 6 story page');
await page.getByText('返回地图').click();
await pause(800);
assert.equal(await page.locator('.level-card.locked').count(), 4, 'level 6 unlocked by clearing level 5');
log('level 6 unlocked; 下一关 goes to it');

// Finale: level 10 first clear draws an epic-or-better new card.
await save({ completedLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9], ownedCards: { trex: 1, trike: 1, stego: 1, brachio: 1, raptor: 1, duck: 1, proto: 1, compy: 1, ovi: 1 }, stars: 0 });
await page.reload();
await pause(900);
const l10 = await playLevel(10, '数一数', '10');
assert.deepEqual(l10.learned, ['一', '二', '三', '四', '五']);
const rarity = await page.locator('.rarity-pill').innerText();
assert.match(rarity, /史诗|传说|隐藏/, `finale card is epic or better: ${rarity}`);
assert.equal(await page.locator('.reward-title').innerText(), '五座岛全部通关啦！');
assert.ok(await page.getByRole('button', { name: /全部通关啦/ }).count());
log('level 10 played:', l10.asked.join(' '), '| finale card:', await page.locator('.reveal-info h2').innerText(), rarity);
await page.getByRole('button', { name: /全部通关啦/ }).click();
await pause(900);
assert.match(await page.locator('.stats').innerText(), /10\/10/);
await page.screenshot({ path: `${SHOTS}/11-home-all-done.png`, fullPage: true });
log('home shows 10/10');

const newCharAudio = audio.filter((a) => /^(char|word|sentence|callout|hint)-(tou|er3|ya|zu|xin|yi|er4|san|si|wu)\./.test(a.file));
assert.ok(newCharAudio.length >= 10, `recorded voice played for new characters (${newCharAudio.length})`);
assert.deepEqual([...new Set(audio.map((a) => a.status))].filter((s) => s >= 400), [], 'no failed audio requests');
log(`${newCharAudio.length} recorded clips for new characters, ${audio.length} audio requests, all ok`);

await ctx.close();
await browser.close();
console.log('errors:', errors.length ? errors : 'none');
assert.equal(errors.length, 0);
