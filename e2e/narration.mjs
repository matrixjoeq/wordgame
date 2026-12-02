// Checks the guidance narration: level story page, a story line per character, tap-to-skip,
// the hand-off to 闯一闯, quiz start / last-question cues, the reward outro, captions, and the voice modes.
// Usage: npm run build && npx vite preview --port 4173 & node e2e/narration.mjs [shots-dir] [video-dir]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';

const URL = process.env.URL || 'http://localhost:4173/';
const SHOTS = process.argv[2] || '/tmp/narration';
const VIDEO_DIR = process.argv[3];
mkdirSync(SHOTS, { recursive: true });
const log = (...a) => console.log('✓', ...a);

const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome' });
const errors = [];

async function open(save, video = false) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, ...(video && VIDEO_DIR ? { recordVideo: { dir: VIDEO_DIR, size: { width: 1024, height: 768 } } } : {}) });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && errors.push(m.text()));
  await page.addInitScript(() => {
    window.__audio = [];
    window.__synth = [];
    const origPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.__instrumented) {
        this.__instrumented = true;
        for (const ev of ['playing', 'ended']) this.addEventListener(ev, () => window.__audio.push({ ev, src: this.currentSrc.split('/audio/')[1] }));
      }
      return origPlay.call(this);
    };
    if (window.speechSynthesis) {
      const orig = speechSynthesis.speak.bind(speechSynthesis);
      speechSynthesis.speak = (u) => {
        window.__synth.push(u.text);
        orig(u);
      };
    }
  });
  await page.goto(URL);
  await page.evaluate((s) => localStorage.setItem('dino-literacy-save', JSON.stringify({ version: 1, ...s })), save);
  await page.reload();
  await page.waitForTimeout(700);
  return { ctx, page };
}

const ended = (page, prefix, timeout = 15000) =>
  page.waitForFunction((p) => window.__audio.some((e) => e.ev === 'ended' && e.src?.startsWith(p)), prefix, { timeout });
const started = (page, prefix, timeout = 15000) =>
  page.waitForFunction((p) => window.__audio.some((e) => e.ev === 'playing' && e.src?.startsWith(p)), prefix, { timeout });
const audioLog = (page) => page.evaluate(() => window.__audio);
const caption = (page) => page.locator('.caption-text').innerText({ timeout: 8000 });

// ---- Natural voice: the whole guided flow of level 1 (also the demo recording) ----
{
  const { ctx, page } = await open({ voiceMode: 'natural' }, true);
  await page.getByText('大小与身体').first().click();
  await page.waitForSelector('.story-page');
  assert.match(await page.locator('.story-text').innerText(), /欢迎来到恐龙谷/);
  assert.deepEqual(await page.locator('.story-char').allInnerTexts(), ['大', '小', '人', '口', '手']);
  await started(page, 'story-1-intro.');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${SHOTS}/01-story-page.png` });
  log('story page: intro text, five characters, intro recording playing');

  // The story finishes and the first card comes by itself, opening with its story line.
  await ended(page, 'story-1-intro.', 20000);
  await page.waitForSelector('.big-hanzi', { timeout: 5000 });
  assert.equal(await page.locator('.big-hanzi').innerText(), '大');
  assert.equal(await caption(page), '咚咚咚，走来一只大恐龙，个子高高的！');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${SHOTS}/02-card-story-line.png` });
  await ended(page, 'char-da.');
  await ended(page, 'word-da.');
  assert.equal(await page.locator('.caption').count(), 0, 'caption goes away once the line is said');
  log('auto-advance to 大: story line with caption, then 大 / 大恐龙');

  // Tap the caption: the story line stops and the character is read straight away.
  await page.getByLabel('下一张').click();
  assert.equal(await caption(page), '蛋壳裂开啦，钻出一只小恐龙。');
  await started(page, 'story-1-xiao.');
  await page.waitForTimeout(400);
  await page.getByLabel('跳过引导语').click();
  await ended(page, 'char-xiao.', 5000);
  assert.ok(!(await audioLog(page)).some((e) => e.ev === 'ended' && e.src.startsWith('story-1-xiao.')), 'skipped line did not finish');
  log('tap on caption skips the story line and goes on to 小');

  // Revisiting a card does not repeat its story line.
  await page.getByLabel('上一张').click();
  await page.waitForTimeout(1500);
  assert.equal(await page.locator('.caption').count(), 0, 'no story line on a revisited card');
  log('revisited card: just the character, no story line');

  // Last card: story line, character, then the hand-off to 闯一闯.
  for (let i = 0; i < 4; i++) {
    await page.getByLabel('下一张').click();
    await page.waitForTimeout(300);
  }
  await ended(page, 'word-shou.', 15000);
  await page.waitForFunction(() => document.querySelector('.caption-text')?.textContent.includes('闯一闯'), null, { timeout: 5000 });
  await started(page, 'story-1-to-quiz.');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${SHOTS}/03-hand-off-to-quiz.png` });
  log('last card hands over to 闯一闯:', await caption(page));

  // Quiz: a start cue, then the first question once the cue is skipped.
  await page.getByRole('button', { name: '闯一闯' }).click();
  await page.waitForSelector('.quiz-page');
  const startCue = await caption(page);
  assert.match(startCue, /闯一闯开始啦|准备好了吗/);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${SHOTS}/04-quiz-start-cue.png` });
  await page.getByLabel('跳过引导语').click();
  const qtype = await page.locator('.scene-card').getAttribute('data-qtype');
  const firstPrompt = { listen_char: 'find-char-', listen_sentence: 'find-in-sentence-', see_image: 'see-image-' }[qtype];
  await started(page, firstPrompt, 5000);
  log('quiz start cue:', startCue, '→ skipped → first question prompt plays');

  for (let q = 0; q < 8; q++) {
    if (q === 7) {
      assert.equal(await caption(page), '最后一题啦，加油！');
      await page.screenshot({ path: `${SHOTS}/05-last-question-cue.png` });
    }
    const count = await page.locator('.page-count').innerText();
    await page.locator('.opt[data-ok]').click();
    await page.waitForFunction((c) => document.querySelector('.reward-title') || document.querySelector('.page-count')?.textContent !== c, count, { timeout: 8000 });
    await page.waitForTimeout(500);
  }
  log('last question opens with "最后一题啦，加油！"');

  await page.waitForSelector('.reward-title');
  assert.match(await caption(page), /恐龙谷的朋友们/);
  await started(page, 'story-1-outro.');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${SHOTS}/06-reward-outro.png` });
  await ended(page, 'story-1-outro.');
  await started(page, 'tap-card-');
  log('reward: level outro, then "tap the card"');
  await ctx.close();
}

// ---- Mute: nothing is played, captions stay long enough to read and the story still moves on ----
{
  const { ctx, page } = await open({ voiceMode: 'mute' });
  await page.getByText('大小与身体').first().click();
  await page.waitForSelector('.story-text');
  await page.waitForSelector('.big-hanzi', { timeout: 12000 });
  assert.equal(await caption(page), '咚咚咚，走来一只大恐龙，个子高高的！');
  await page.waitForTimeout(1500);
  assert.equal(await page.locator('.caption').count(), 1, 'muted caption lingers for reading');
  assert.equal((await audioLog(page)).filter((e) => e.src !== 'silence.mp3').length, 0, 'mute plays no recordings');
  assert.deepEqual(await page.evaluate(() => window.__synth.filter(Boolean)), [], 'mute speaks nothing');
  log('mute: silent, story auto-advances, captions linger');
  await ctx.close();
}

// ---- Captions off: no subtitle text, but a small 跳过 button still lets a tap skip ----
{
  const { ctx, page } = await open({ voiceMode: 'natural', showCaptions: false });
  await page.getByText('大小与身体').first().click();
  await page.waitForSelector('.story-page');
  assert.equal(await page.locator('.story-text').count(), 0);
  await page.getByLabel('开始认字').click();
  await started(page, 'story-1-da.');
  assert.equal(await page.locator('.caption-text').count(), 0);
  assert.equal(await page.locator('.caption.skip-only').innerText(), '跳过 ⏭');
  await page.screenshot({ path: `${SHOTS}/07-captions-off.png` });
  await page.getByLabel('跳过引导语').click();
  await ended(page, 'char-da.', 5000);
  log('captions off: 跳过 chip skips the story line');
  await ctx.close();
}

// ---- System voice: guidance goes through Web Speech ----
{
  const { ctx, page } = await open({ voiceMode: 'system' });
  await page.getByText('大小与身体').first().click();
  await page.waitForSelector('.big-hanzi', { timeout: 25000 });
  await page.waitForTimeout(1500);
  const synth = await page.evaluate(() => window.__synth);
  assert.ok(synth.some((t) => t.startsWith('欢迎来到恐龙谷')), `story via Web Speech (${JSON.stringify(synth)})`);
  assert.equal((await audioLog(page)).filter((e) => e.src !== 'silence.mp3').length, 0, 'system mode plays no recordings');
  log('system voice: story spoken via Web Speech');
  await ctx.close();
}

await browser.close();
console.log('errors:', errors.length ? errors : 'none');
assert.deepEqual(errors, []);
