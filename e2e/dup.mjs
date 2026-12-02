import { chromium } from 'playwright';

const out = process.argv[2];
const browser = await chromium.launch({ executablePath: '/usr/local/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await page.goto('http://localhost:4173/');
const ids = ['trex','trike','stego','brachio','raptor','duck','proto','compy','ovi','ankylo','para','pachy','iguano','cory','plesio','spino','ptera','diplo','mosa','therizino','deino','giga','quetzal','rainbow'];
await page.evaluate((ids) => localStorage.setItem('dino-literacy-save', JSON.stringify({ version: 1, completedLevels: [1], stars: 40, ownedCards: Object.fromEntries(ids.map((i) => [i, 1])) })), ids);
await page.reload();
await page.waitForTimeout(600);
await page.getByText('大小与身体').first().click();
await page.getByLabel('开始认字').click();
for (let i = 0; i < 4; i++) { await page.waitForTimeout(250); await page.getByLabel('下一张').click(); }
await page.getByRole('button', { name: '闯一闯' }).click();
for (let i = 0; i < 8; i++) { await page.waitForTimeout(700); await page.locator('.opt[data-ok]').click(); await page.waitForTimeout(900); }
await page.locator('.flip-wrap').click();
await page.waitForTimeout(2600);
console.log('dup shown:', await page.locator('.dup-note').count());
await page.screenshot({ path: out });
await browser.close();
