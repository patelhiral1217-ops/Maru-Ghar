// Maru Ghar — final desktop + mobile browser verification.
// Runs a real headless Chromium against the built www/ folder and saves
// screenshots to review/final/. Exits non-zero when an assertion fails.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.join(root, 'www');
const shotDir = path.join(root, 'review', 'final');
fs.mkdirSync(shotDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  let file = path.join(webDir, url === '/' ? 'index.html' : url);
  if (!file.startsWith(webDir)) { res.writeHead(403).end('forbidden'); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const results = [];
function check(name, ok, extra = '') {
  results.push({ name, ok, extra });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${extra ? ' :: ' + extra : ''}`);
}

const AREAS = ['સેક્ટર 1', 'સેક્ટર 30', 'રાંદેસણ', 'પેથાપુર', 'દહેગામ', 'વૈષ્ણોદેવી', 'ચિલોડા', 'નાના ચિલોડા', 'મોટા ચિલોડા'];

async function runViewport(browser, label, viewport, shots) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: label === 'mobile' ? 2 : 1, isMobile: label === 'mobile', hasTouch: label === 'mobile' });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e.message || e)));

  await page.goto('http://127.0.0.1:PORT/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const trigger = page.locator('#mgCityBrowserOpen');
  await trigger.waitFor({ state: 'visible', timeout: 25000 });
  check(`[${label}] city button visible`, true);

  await page.screenshot({ path: path.join(shotDir, `${label}-home.png`) });

  await trigger.click();
  const content = page.locator('#mgCityBrowserContent');
  await content.waitFor({ state: 'visible', timeout: 15000 });
  const cityText = await content.innerText();
  check(`[${label}] picker lists Gandhinagar`, cityText.includes('ગાંધીનગર'));

  await page.getByRole('button', { name: /ગાંધીનગર/ }).first().click();
  await page.waitForTimeout(700);
  const areaText = await page.locator('#mgCityBrowserContent').innerText();
  const missing = AREAS.filter((a) => !areaText.includes(a));
  check(`[${label}] all required Gandhinagar areas listed`, missing.length === 0, missing.length ? 'missing: ' + missing.join(', ') : `${AREAS.length} areas ok`);
  await page.screenshot({ path: path.join(shotDir, `${label}-city-picker.png`) });

  await page.getByRole('button', { name: 'મોટા ચિલોડા', exact: true }).first().click();
  await page.waitForTimeout(600);
  const triggerText = await trigger.innerText();
  check(`[${label}] selection label shows city + area`, triggerText.includes('ગાંધીનગર') && triggerText.includes('મોટા ચિલોડા'), triggerText.trim());

  const bodyText = await page.locator('body').innerText();
  check(`[${label}] Privacy Policy available in app`, bodyText.includes('ગોપનીયતા'));

  await page.selectOption('#mgLanguage', 'en');
  await page.waitForTimeout(900);
  const lang = await page.evaluate(() => document.documentElement.lang);
  check(`[${label}] language switch to English applies`, lang === 'en', `html lang=${lang}`);
  const enText = await page.locator('body').innerText();
  check(`[${label}] English UI text rendered`, /City|Settings|Property|Search/i.test(enText));
  await page.screenshot({ path: path.join(shotDir, `${label}-english.png`) });
  await page.selectOption('#mgLanguage', 'gu');
  await page.waitForTimeout(700);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`[${label}] no horizontal page overflow`, overflow <= 2, `overflow=${overflow}px`);

  await page.goto('http://127.0.0.1:PORT/admin.html#login', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(2500);
  const loginCount = await page.locator('#loginForm').count();
  const dashHidden = await page.evaluate(() => {
    const d = document.querySelector('#dashboard');
    return !d || d.classList.contains('hidden');
  });
  check(`[${label}] admin panel requires login`, loginCount === 1 && dashHidden);
  await page.screenshot({ path: path.join(shotDir, `${label}-admin-login.png`) });

  check(`[${label}] no page errors`, pageErrors.length === 0, pageErrors.slice(0, 2).join(' | '));
  await context.close();
}

const port = 4310;
server.listen(port, '127.0.0.1', async () => {
  let browser;
  try {
    browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const original = String(port);
    // substitute the port placeholder used inside the helper
    const patched = runViewport.toString().replaceAll("'http://127.0.0.1:PORT/'", `'http://127.0.0.1:${original}/'`);
    const fn = new Function('return ' + patched.replace('async function runViewport', 'async function'));
    const runner = fn();
    await runner(browser, 'desktop', { width: 1440, height: 900 });
    await runner(browser, 'mobile', { width: 390, height: 844 });
  } catch (err) {
    check('browser run', false, String(err && err.message ? err.message : err));
  } finally {
    if (browser) await browser.close();
    server.close();
  }
  const failed = results.filter((r) => !r.ok);
  console.log(`\nMARU GHAR UI CHECK — ${results.length - failed.length}/${results.length} assertions passed`);
  if (failed.length) {
    console.log('FAILED: ' + failed.map((f) => f.name).join(' | '));
    process.exit(1);
  }
  console.log('Screenshots: review/final/');
});
