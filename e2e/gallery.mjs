import { chromium } from 'playwright';

const URL = 'http://localhost:4173/';
const out = process.argv[2] || '/tmp/shots';
const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome' });

const tablet = await browser.newPage({ viewport: { width: 1024, height: 768 } });
await tablet.goto(URL); await tablet.waitForTimeout(700);
await tablet.screenshot({ path: `${out}/home-tablet.png` });
await tablet.screenshot({ path: `${out}/home-tablet-full.png`, fullPage: true });

const all = {};
for (const id of ['trex','trike','stego','brachio','raptor','duck','proto','compy','ovi','ankylo','para','pachy','iguano','cory','plesio','spino','ptera','diplo','mosa','therizino','deino','giga','quetzal','rainbow']) all[id] = 1;
await tablet.evaluate((o) => localStorage.setItem('dino-literacy-save', JSON.stringify({ version: 1, ownedCards: o, unlockAll: true })), all);
await tablet.reload();
await tablet.getByText('恐龙图鉴', { exact: false }).first().click();
await tablet.waitForTimeout(500);
await tablet.screenshot({ path: `${out}/codex-all.png`, fullPage: true });

await tablet.goto(URL); await tablet.waitForTimeout(700);
const levels = ['大小与身体', '山水与森林', '日月与天空', '家人与我'];
for (const [li, name] of levels.entries()) {
  await tablet.getByText(name).first().click();
  await tablet.getByLabel('开始认字').click();
  for (let i = 0; i < 5; i++) {
    await tablet.waitForTimeout(450);
    await tablet.locator('.scene-card').screenshot({ path: `${out}/scene-${li + 1}-${i + 1}.png` });
    if (li === 0 && i === 0) await tablet.screenshot({ path: `${out}/learn-tablet.png` });
    if (i < 4) await tablet.getByLabel('下一张').click();
  }
  await tablet.getByText('返回地图').click();
}

const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await phone.goto(URL); await phone.waitForTimeout(700);
await phone.screenshot({ path: `${out}/home-phone.png` });
const overflow = await phone.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
console.log('phone overflow:', overflow);
await browser.close();
