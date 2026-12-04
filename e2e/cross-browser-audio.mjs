// Recorded voice under restrictive autoplay in Chromium, WebKit and Firefox, with the Xiaomi Pad browser
// (MIUI/HyperOS 小米浏览器) as the main target: narration must keep playing after the first tap even when the
// first touch is a scroll, a blocked line must show "点一下听声音" and replay after that tap, and tapping the
// caption must still skip.
// Usage: npm run build && npx vite preview --port 4173 & node e2e/cross-browser-audio.mjs [case-filter]
// Needs `npx playwright install chromium firefox webkit`. Firefox only plays with an audio output; on a
// headless Linux box start one first: pulseaudio -D --exit-idle-time=-1 && pactl load-module module-null-sink
import { chromium, devices, firefox, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { audioProbe, endedClips, strictGestureShim } from './audio-probe.mjs';

const URL = process.env.URL || 'http://localhost:4173/';
const only = process.argv[2];

const XIAOMI_PAD_UA =
  'Mozilla/5.0 (Linux; U; Android 14; zh-cn; 23046RP50C Build/UKQ1.230804.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/115.0.5790.168 Safari/537.36 XiaoMi/MiuiBrowser/18.4.40';
const IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1';
const xiaomiPad = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: XIAOMI_PAD_UA, locale: 'zh-CN' };
const desktop = { viewport: { width: 1024, height: 768 } };
const gestureRequired = { args: ['--autoplay-policy=user-gesture-required'] };
const strictFirefox = { firefoxUserPrefs: { 'media.autoplay.default': 1, 'media.autoplay.blocking_policy': 2 } };

const FLOW = ['story-1-intro.', 'story-1-da.', 'char-da.', 'word-da.'];
const results = [];

async function open(type, launch, ctxOpts, { strict = false, initScripts = [] } = {}) {
  const browser = await type.launch(launch);
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  if (strict) await page.addInitScript(strictGestureShim);
  for (const s of initScripts) await page.addInitScript(s);
  await page.addInitScript(audioProbe);
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(800);
  return { browser, page, errors, touch: !!ctxOpts.hasTouch };
}

const tap = (t, locator) => (t.touch ? locator.tap() : locator.click());
const log = (page) => page.evaluate(() => window.__audio);
const waitEnded = (page, prefix, timeout = 20000) =>
  page.waitForFunction((p) => window.__audio.some((e) => e.ev === 'ended' && e.src?.startsWith(p)), prefix, { timeout });
const waitPlaying = (page, prefix, timeout = 8000) =>
  page.waitForFunction((p) => window.__audio.some((e) => e.ev === 'playing' && e.src?.startsWith(p)), prefix, { timeout });

async function swipeUp(t) {
  const cdp = await t.page.context().newCDPSession(t.page);
  const at = (y) => [{ x: 640, y }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(650) });
  for (let y = 630; y >= 330; y -= 20) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(y) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await t.page.waitForTimeout(500);
}

async function openLevel1(t) {
  const card = t.page.getByText('大小与身体').first();
  await card.scrollIntoViewIfNeeded();
  await tap(t, card);
}

async function expectFlow(t, engine) {
  for (const clip of FLOW) await waitEnded(t.page, clip);
  const l = await log(t.page);
  const engines = new Set(l.filter((e) => e.ev === 'playing' && e.src !== 'silence.mp3').map((e) => e.engine));
  if (engine) assert.deepEqual([...engines], [engine], `expected every clip on ${engine}, got ${[...engines]}`);
  assert.equal(await t.page.evaluate(() => window.__maxConcurrent), 1, 'clips never overlap');
  assert.equal(await t.page.locator('.tap-to-hear').count(), 0, 'no tap hint while audio works');
  return [...engines].join('+');
}

async function run(name, fn) {
  if (only && !name.includes(only)) return;
  const started = Date.now();
  try {
    const note = await fn();
    results.push(`✓ ${name}${note ? ` — ${note}` : ''} (${((Date.now() - started) / 1000).toFixed(0)}s)`);
  } catch (e) {
    results.push(`✗ ${name}: ${e.message.split('\n')[0]}`);
    process.exitCode = 1;
  }
  console.log(results.at(-1));
}

async function withPage(args, fn) {
  const t = await open(...args);
  try {
    const note = await fn(t);
    assert.deepEqual(t.errors, [], 'no page errors');
    return note;
  } finally {
    await t.browser.close();
  }
}

await run('xiaomi pad · strict gestures · swipe first, then tap: story + card auto-read, caption skip', () =>
  withPage([chromium, gestureRequired, xiaomiPad, { strict: true }], async (t) => {
    await swipeUp(t);
    await openLevel1(t);
    const engines = await expectFlow(t, 'webaudio');
    await tap(t, t.page.getByLabel('下一张'));
    await waitPlaying(t.page, 'story-1-xiao.');
    await t.page.waitForTimeout(400);
    await tap(t, t.page.getByLabel('跳过引导语'));
    await waitEnded(t.page, 'char-xiao.', 6000);
    assert.ok(!endedClips(await log(t.page)).some((s) => s.startsWith('story-1-xiao.')), 'skipped line did not finish');
    return `${engines}; skip works`;
  }),
);

await run('xiaomi pad · strict gestures · no tap yet: "点一下听声音" appears, tapping it plays the line', () =>
  withPage([chromium, gestureRequired, xiaomiPad, { strict: true }], async (t) => {
    // An untrusted click navigates without giving the page a user gesture.
    await t.page.getByText('大小与身体').first().evaluate((el) => el.click());
    const hint = t.page.locator('.tap-to-hear');
    await hint.waitFor({ timeout: 8000 });
    assert.equal(endedClips(await log(t.page)).length, 0, 'nothing could play before the tap');
    assert.match(await t.page.locator('.story-text').innerText(), /欢迎来到恐龙谷/, 'story text stays up while waiting');
    await hint.tap({ force: true });
    await waitPlaying(t.page, 'story-1-intro.', 4000);
    assert.equal(await hint.count(), 0, 'hint hides once the line plays');
    await expectFlow(t, 'webaudio');
  }),
);

await run('xiaomi pad · strict gestures · no tap yet: tapping the story to skip still works, and unlocks audio', () =>
  withPage([chromium, gestureRequired, xiaomiPad, { strict: true }], async (t) => {
    await t.page.getByText('大小与身体').first().evaluate((el) => el.click());
    await t.page.locator('.tap-to-hear').waitFor({ timeout: 8000 });
    await t.page.locator('.story-card').tap({ position: { x: 40, y: 40 } });
    await t.page.waitForSelector('.big-hanzi', { timeout: 4000 });
    assert.equal(await t.page.locator('.tap-to-hear').count(), 0, 'hint goes away with the skipped line');
    await waitEnded(t.page, 'story-1-da.');
    await waitEnded(t.page, 'char-da.');
  }),
);

await run('xiaomi pad · strict gestures · missing recording: Web Speech fallback, no tap hint', () =>
  withPage([chromium, gestureRequired, xiaomiPad, { strict: true }], async (t) => {
    await t.page.route('**/audio/story-1-da.*', (r) => r.fulfill({ status: 404, body: '' }));
    await openLevel1(t);
    await waitEnded(t.page, 'story-1-intro.');
    await t.page.waitForFunction(() => window.__synth.some((s) => s.startsWith('咚咚咚')), null, { timeout: 8000 });
    await waitEnded(t.page, 'char-da.');
    assert.equal(await t.page.locator('.tap-to-hear').count(), 0);
  }),
);

await run('chromium desktop · user-gesture-required policy', () =>
  withPage([chromium, gestureRequired, desktop], async (t) => {
    await openLevel1(t);
    return expectFlow(t, 'webaudio');
  }),
);

await run('chromium phone (Pixel 7) · user-gesture-required policy', () =>
  withPage([chromium, gestureRequired, devices['Pixel 7']], async (t) => {
    await openLevel1(t);
    return expectFlow(t, 'webaudio');
  }),
);

await run('webkit iPad', () =>
  withPage([webkit, {}, { ...devices['iPad (gen 7)'] }], async (t) => {
    await openLevel1(t);
    return expectFlow(t);
  }),
);

await run('webkit desktop', () =>
  withPage([webkit, {}, desktop], async (t) => {
    await openLevel1(t);
    return expectFlow(t, 'webaudio');
  }),
);

await run('webkit iPad without navigator.audioSession (iOS < 16.4): shared <audio> element', () =>
  withPage(
    [webkit, {}, { ...devices['iPad (gen 7)'], userAgent: IPAD_UA }, { initScripts: [() => delete Navigator.prototype.audioSession] }],
    async (t) => {
      await openLevel1(t);
      return expectFlow(t, 'element');
    },
  ),
);

await run('webkit iPhone', () =>
  withPage([webkit, {}, devices['iPhone 13']], async (t) => {
    await openLevel1(t);
    return expectFlow(t);
  }),
);

await run('firefox · default autoplay', () =>
  withPage([firefox, {}, desktop], async (t) => {
    await openLevel1(t);
    return expectFlow(t);
  }),
);

await run('firefox · audible autoplay blocked, transient activation only', () =>
  withPage([firefox, strictFirefox, desktop], async (t) => {
    await openLevel1(t);
    return expectFlow(t);
  }),
);

console.log(`\n${results.join('\n')}`);
