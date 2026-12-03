// Captures full-resolution screenshots of the real deployed game surfaces so the
// promo shows the actual website instead of a recreated mock.
// Usage: node scripts/capture-site.mjs [baseUrl]
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.argv[2] || 'https://pixelcoder-six.vercel.app';
const OUT = path.resolve('public/site');
const SOLUTION_HEAD = 'hero_name = "Aria"\n';
const log = (...a) => console.log('[site]', ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: false });
const viewport = { width: 1920, height: 1080 };
const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('console', (m) => m.type() === 'error' && log('console error:', m.text().slice(0, 200)));

const shot = async (name) => {
  const file = path.join(OUT, name + '.png');
  await page.screenshot({ path: file, animations: 'disabled' });
  log('captured', name);
};

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.getByRole('button', { name: /DAFTAR/i }).click();
const user = 'shot' + String(Date.now()).slice(-6);
await page.locator('input[autocomplete="username"]').fill(user);
await page.locator('input[type="email"]').fill(user + '@pixelcoder.test');
await page.locator('input[type="password"]').fill('demo1234');
await page.locator('form button[type="submit"]').click();
await page.getByText(/MULAI|LANJUTKAN/).first().waitFor({ timeout: 30000 });
log('account ready', user);
await sleep(900);
await shot('landing');

await page.getByText(/MULAI|LANJUTKAN/).first().click();
await page.locator('canvas').first().waitFor({ timeout: 20000 });
await sleep(1200);
await shot('overworld');

const key = (type, code) =>
  page.evaluate(
    ([t, c]) => window.dispatchEvent(new KeyboardEvent(t, { code: c, key: c, bubbles: true })),
    [type, code],
  );
await key('keydown', 'ArrowRight');
let inBattle = false;
for (let i = 0; i < 40 && !inBattle; i++) {
  await sleep(250);
  inBattle = (await page.getByRole('button', { name: /SERANGAN KODE/ }).count()) > 0;
}
await key('keyup', 'ArrowRight');
if (!inBattle) throw new Error('never reached the battle scene');
await page.getByRole('button', { name: /SERANGAN KODE/ }).click();
const editor = page.locator('textarea[aria-label="Solution code editor"]');
await editor.waitFor({ timeout: 20000 });
await editor.click();
await editor.type(SOLUTION_HEAD, { delay: 40 });
await sleep(600);
await shot('battle');

await page.keyboard.press('Escape'); // BATTLE_CODE -> BATTLE_COMMAND
await sleep(500);
await page.keyboard.press('Escape'); // open the pause menu
await sleep(900);
const armoryRow = page.getByRole('button', { name: /Armory/i }).first();
await armoryRow.waitFor({ timeout: 15000 });
await armoryRow.click();
await sleep(1000);
await shot('armory');
const heroesTab = page.getByRole('button', { name: /Hero \(/ });
if (await heroesTab.count()) {
  await heroesTab.first().click();
  await sleep(700);
  await shot('armory-heroes');
}

await page.goto(BASE + '/arena', { waitUntil: 'domcontentloaded' });
await sleep(2500);
await shot('arena');
await page.goto(BASE + '/leaderboard', { waitUntil: 'domcontentloaded' });
await sleep(2500);
await shot('leaderboard');
await page.goto(BASE + '/dashboard', { waitUntil: 'domcontentloaded' });
await sleep(2000);
await shot('dashboard');

await ctx.close();
await browser.close();
log('done');
