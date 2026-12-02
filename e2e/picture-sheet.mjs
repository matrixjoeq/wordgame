// Contact sheet of every character's picture, exactly as the 看图选字 quiz shows it (scene only, no hanzi).
// Usage: npm run build && npx vite preview & node e2e/picture-sheet.mjs out.png "title" [first-last]
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const APP = 'http://localhost:4173/';
const out = process.argv[2] || '/tmp/picture-sheet.png';
const title = process.argv[3] || '看图选字 · 全部图片';
const [first, last] = (process.argv[4] || '1-99').split('-').map(Number);
const content = readFileSync(new URL('../src/content/content.ts', import.meta.url), 'utf8');
const hanziOf = Object.fromEntries([...content.matchAll(/^ {2}(\w+): \{ id: '\w+', hanzi: '(.)'/gm)].map((m) => [m[1], m[2]]));
const LEVELS = [...content.matchAll(/\{ id: (\d+), islandId: \d+, title: '([^']+)', charIds: \[([^\]]+)\] \}/g)]
  .map((m) => ({ id: Number(m[1]), name: m[2], chars: m[3].match(/\w+/g).map((id) => hanziOf[id]) }))
  .filter((l) => l.id >= first && l.id <= last);
const wordOf = (h) => content.match(new RegExp(`hanzi: '${h}'.*?word: '([^']+)'`))?.[1] ?? '';

const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });
await page.goto(APP);
await page.evaluate(() => localStorage.setItem('dino-literacy-save', JSON.stringify({ version: 1, unlockAll: true })));
await page.reload();
// The eye toggle and review badge exist only on learn cards; the quiz shows just the speaker button.
await page.addStyleTag({ content: '.scene-eye,.review-badge{display:none!important}' });
await page.waitForTimeout(700);

const rows = [];
for (const { id, name, chars } of LEVELS) {
  await page.getByText(name).first().click();
  await page.getByLabel('开始认字').click();
  const cells = [];
  for (let i = 0; i < chars.length; i++) {
    await page.waitForTimeout(500);
    const png = await page.locator('.scene-card .scene-svg').screenshot();
    if (process.env.CELLS) { mkdirSync(process.env.CELLS, { recursive: true }); writeFileSync(`${process.env.CELLS}/${chars[i]}.png`, png); }
    cells.push({ hanzi: chars[i], word: wordOf(chars[i]), src: `data:image/png;base64,${png.toString('base64')}` });
    if (i < chars.length - 1) await page.getByLabel('下一张').click();
  }
  rows.push({ id, name, cells });
  await page.getByText('返回地图').click();
  await page.waitForTimeout(400);
}

const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:24px;background:#fdf6e3;font-family:"Noto Sans CJK SC","PingFang SC",sans-serif;color:#3a2e2a;width:max-content}
h1{margin:0 0 16px;font-size:30px}
.row{display:flex;gap:14px;align-items:flex-start;margin-bottom:18px}
.lv{width:90px;font-size:18px;font-weight:700;padding-top:70px;text-align:center}
.cell{background:#fff;border-radius:16px;padding:8px;box-shadow:0 2px 6px #0002}
.cell img{width:300px;height:195px;display:block;border-radius:10px}
.cap{display:flex;align-items:baseline;gap:8px;padding:6px 4px 0}
.h{font-size:34px;font-weight:800}.w{font-size:18px;color:#7a6a60}
</style><h1>${title}</h1>${rows.map((r) => `<div class="row"><div class="lv">第${r.id}关<br>${r.name}</div>${r.cells
  .map((c) => `<div class="cell"><img src="${c.src}"><div class="cap"><span class="h">${c.hanzi}</span><span class="w">${c.word}</span></div></div>`)
  .join('')}</div>`).join('')}`;
const sheet = await browser.newPage({ viewport: { width: 800, height: 600 } });
await sheet.setContent(html);
await sheet.waitForTimeout(300);
await sheet.screenshot({ path: out, fullPage: true });
await browser.close();
console.log('wrote', out);
