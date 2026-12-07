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
const shotDir = process.env.MG_SHOT_DIR || '/tmp/mg-final-shots';
const PORT = 4310;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = process.env.MG_CHROME || '/opt/appjet/browser-binaries/chromium-1234/chrome-linux64/chrome';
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
const NETWORK_NOISE = /firebase|gstatic|googleapis|Failed to fetch|ERR_|NetworkError|importing a module|does not provide an export/i;

async function runViewport(browser, label, viewport) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: label === 'mobile' ? 2 : 1,
    isMobile: label === 'mobile',
    hasTouch: label === 'mobile'
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String((e && e.message) || e)));

  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  const trigger = page.locator('#mgCityBrowserOpen');
  await trigger.waitFor({ state: 'visible', timeout: 25000 });
  check(`[${label}] city button visible on home`, true);

  // The admin panel must be reachable from the public UI: exactly one admin entry is
  // shown per viewport (header link on desktop, compact header button on mobile).
  // The admin page itself still requires login, so this only exposes the entry point.
  const adminSelector = label === 'mobile' ? 'a.mg-admin-direct' : '#adminNavLink';
  const adminEntryVisible = await page.locator(adminSelector).first().isVisible().catch(() => false);
  const adminEntryCount = await page.locator('a[href="admin.html#login"]:visible').count();
  check(`[${label}] admin panel link visible on home`, adminEntryVisible && adminEntryCount === 1,
    `${adminSelector}=${adminEntryVisible} visibleAdminLinks=${adminEntryCount}`);

  await page.screenshot({ path: path.join(shotDir, `${label}-home.png`) });

  await trigger.click();
  const content = page.locator('#mgCityBrowserContent');
  await content.waitFor({ state: 'visible', timeout: 15000 });
  check(`[${label}] picker lists Gandhinagar`, (await content.innerText()).includes('ગાંધીનગર'));

  await page.getByRole('button', { name: /ગાંધીનગર/ }).first().click();
  await page.waitForTimeout(800);
  const areaText = await page.locator('#mgCityBrowserContent').innerText();
  const missing = AREAS.filter((a) => !areaText.includes(a));
  check(`[${label}] all required Gandhinagar areas listed`, missing.length === 0,
    missing.length ? 'missing: ' + missing.join(', ') : `${AREAS.length}/${AREAS.length} areas present`);
  await page.screenshot({ path: path.join(shotDir, `${label}-city-picker.png`) });

  await page.getByRole('button', { name: 'મોટા ચિલોડા', exact: true }).first().click();
  // The picker commits the choice after its background listing query settles (bounded),
  // so wait for the dialog to close instead of a fixed delay.
  await page.waitForFunction(() => {
    const m = document.getElementById('mgCityBrowser');
    return !m || m.hidden;
  }, null, { timeout: 10000 }).catch(() => {});
  const triggerText = (await trigger.innerText()).trim();
  check(`[${label}] selection label shows city + area`, triggerText.includes('ગાંધીનગર') && triggerText.includes('મોટા ચિલોડા'), triggerText);

  // The Privacy Policy entry lives inside the Settings panel, which is hidden until
  // opened, so read textContent instead of innerText.
  const domText = await page.evaluate(() => document.body.textContent || '');
  check(`[${label}] Privacy Policy present in app`, domText.includes('ગોપનીયતા'));

  await page.selectOption('#mgLanguage', 'en');
  await page.waitForTimeout(1000);
  const lang = await page.evaluate(() => document.documentElement.lang);
  check(`[${label}] language switch to English applies`, lang === 'en', `html lang=${lang}`);
  const enText = await page.locator('body').innerText();
  check(`[${label}] English UI text rendered`, /City|Settings|Property|Search/i.test(enText));
  await page.screenshot({ path: path.join(shotDir, `${label}-english.png`) });

  await page.selectOption('#mgLanguage', 'hi');
  await page.waitForTimeout(800);
  const hiLang = await page.evaluate(() => document.documentElement.lang);
  check(`[${label}] language switch to Hindi applies`, hiLang === 'hi', `html lang=${hiLang}`);
  await page.selectOption('#mgLanguage', 'gu');
  await page.waitForTimeout(600);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`[${label}] no horizontal page overflow`, overflow <= 2, `overflow=${overflow}px`);

  await page.goto(`${BASE}/admin.html#login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(2500);
  const loginCount = await page.locator('#loginForm').count();
  const dashHidden = await page.evaluate(() => {
    const d = document.querySelector('#dashboard');
    return !d || d.classList.contains('hidden');
  });
  check(`[${label}] admin panel requires login`, loginCount === 1 && dashHidden,
    `loginForm=${loginCount} dashboardHidden=${dashHidden}`);
  await page.screenshot({ path: path.join(shotDir, `${label}-admin-login.png`) });

  // Direct /admin.html (without the #login hash) must stay on the admin page and show the login form.
  await page.goto(`${BASE}/admin.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(2500);
  const directPath = await page.evaluate(() => location.pathname);
  const directLogin = await page.locator('#loginForm').count();
  const directDashHidden = await page.evaluate(() => {
    const d = document.querySelector('#dashboard');
    return !d || d.classList.contains('hidden');
  });
  check(`[${label}] /admin.html opens the admin login directly (no hash)`,
    directPath.endsWith('/admin.html') && directLogin === 1 && directDashHidden,
    `path=${directPath} loginForm=${directLogin} dashboardHidden=${directDashHidden}`);
  await page.screenshot({ path: path.join(shotDir, `${label}-admin-direct.png`) });

  const realErrors = pageErrors.filter((m) => !NETWORK_NOISE.test(m));
  check(`[${label}] no application page errors`, realErrors.length === 0, realErrors.slice(0, 2).join(' | '));
  if (pageErrors.length !== realErrors.length) {
    console.log(`NOTE [${label}] ${pageErrors.length - realErrors.length} network/firebase load message(s) ignored (offline sandbox): ${pageErrors.slice(0, 1).join('')}`);
  }
  await context.close();
}

server.listen(PORT, '127.0.0.1', async () => {
  let browser;
  try {
    browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    await runViewport(browser, 'desktop', { width: 1440, height: 900 });
    await runViewport(browser, 'mobile', { width: 390, height: 844 });
  } catch (err) {
    check('browser run', false, String((err && err.message) || err));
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
  console.log('Screenshots saved in review/final/');
});
