// Checks bundled voice playback: files load (200), clips actually play to the end,
// clips never overlap, speech starts after the first tap, and a missing file falls back to Web Speech.
// Usage: npx vite preview --port 4173 & node e2e/audio.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const URL = process.env.URL || 'http://localhost:4173/';
const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome' });
const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

const audioResponses = [];
page.on('response', (r) => r.url().includes('/audio/') && audioResponses.push({ url: r.url().split('/audio/')[1], status: r.status() }));

await page.addInitScript(() => {
  const log = (window.__audioLog = []);
  window.__synthLog = [];
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (!this.__instrumented) {
      this.__instrumented = true;
      window.__players = (window.__players ?? 0) + 1;
      for (const ev of ['playing', 'ended', 'pause', 'error']) {
        this.addEventListener(ev, () => log.push({ ev, src: this.currentSrc.split('/audio/')[1], t: performance.now() }));
      }
    }
    return origPlay.call(this);
  };
  if (window.speechSynthesis) {
    const orig = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = (u) => {
      window.__synthLog.push(u.text);
      orig(u);
    };
  }
});

const pause = (ms) => page.waitForTimeout(ms);
const audioLog = () => page.evaluate(() => window.__audioLog);
const played = (log) => log.filter((e) => e.ev === 'ended' && e.src !== 'silence.mp3').map((e) => e.src);

await page.goto(URL);
await page.evaluate(() => localStorage.clear());
await page.reload();
await pause(800);

// First tap opens level 1; the story intro and the card's auto-read (timer-driven, not in the tap) must still play.
await page.getByText('大小与身体').first().click();
await page.waitForSelector('.big-hanzi', { timeout: 20000 });
await pause(6500);
let log = await audioLog();
assert.ok(played(log).some((s) => s.startsWith('story-1-intro.')), 'story intro played');
assert.ok(played(log).some((s) => s.startsWith('story-1-da.')), 'story line for 大 played');
assert.ok(played(log).some((s) => s.startsWith('char-da.')), 'auto-read played 大');
assert.ok(played(log).some((s) => s.startsWith('word-da.')), 'auto-read played 大恐龙');
console.log('✓ auto-read after first tap:', played(log).join(', '));

// Tapping quickly: each new tap interrupts the previous clip (no overlap).
await page.getByLabel('记一记').click();
await pause(300);
await page.getByLabel('听短句').click();
await pause(4000);
log = await audioLog();
assert.equal(await page.evaluate(() => window.__players), 1, 'all speech goes through one media element, so clips cannot overlap');
assert.ok(played(log).some((s) => s.startsWith('sentence-da.')), 'sentence played to the end');
assert.ok(!played(log).some((s) => s.startsWith('hint-da.')), 'interrupted hint did not finish');
console.log('✓ interrupt: hint stopped, sentence played');

// A missing recording falls back to Web Speech.
await page.route('**/audio/word-xiao.*', (r) => r.fulfill({ status: 404, body: '' }));
await page.getByLabel('下一张').click();
await pause(7000);
const synth = await page.evaluate(() => window.__synthLog);
assert.ok(synth.includes('小恐龙'), `fallback to Web Speech for missing file (got ${JSON.stringify(synth)})`);
console.log('✓ missing file → Web Speech fallback:', synth.join(', '));

// System voice mode uses Web Speech only; mute plays nothing.
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('dino-literacy-save') ?? '{"version":1}');
  localStorage.setItem('dino-literacy-save', JSON.stringify({ ...s, voiceMode: 'system' }));
});
await page.reload();
await pause(600);
await page.evaluate(() => (window.__synthLog.length = 0));
await page.getByText('大小与身体').first().click();
// Without a Chinese system voice the story "finishes" at once and the page moves on by itself.
await page.getByLabel('开始认字').click({ timeout: 1500 }).catch(() => {});
await page.waitForSelector('.big-hanzi');
await pause(6000);
log = await audioLog();
assert.equal(played(log).length, 0, 'system mode plays no recordings');
assert.ok((await page.evaluate(() => window.__synthLog)).includes('大'), 'system mode speaks via Web Speech');
console.log('✓ system mode → Web Speech only');

await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('dino-literacy-save') ?? '{"version":1}');
  localStorage.setItem('dino-literacy-save', JSON.stringify({ ...s, voiceMode: 'mute' }));
});
await page.reload();
await pause(600);
await page.getByText('大小与身体').first().click();
await pause(1000);
await page.getByLabel('开始认字').click();
await pause(2000);
assert.equal(played(await audioLog()).length, 0, 'mute plays no recordings');
assert.deepEqual(await page.evaluate(() => window.__synthLog.filter(Boolean)), [], 'mute speaks nothing');
console.log('✓ mute → silent');

const bad = audioResponses.filter((r) => r.status !== 200 && r.status !== 206 && r.status !== 304 && !r.url.startsWith('word-xiao.'));
assert.deepEqual(bad, [], 'all audio requests succeed');
console.log(`✓ ${audioResponses.length} audio requests, statuses:`, [...new Set(audioResponses.map((r) => r.status))].join(','));
assert.deepEqual(errors, []);
await browser.close();
