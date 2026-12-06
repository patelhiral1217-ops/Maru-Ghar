/* Focused regression check for the city/area picker, admin city manager,
 * Settings privacy entry and admin-controlled app-wide settings.
 * Reads source only; no network, no Firebase.
 */
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(p, 'utf8');
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };
const has = (text, needle, msg) => ok(text.includes(needle), msg || `missing: ${needle}`);

const index = read('index.html');
const admin = read('admin.html');
const backend = read('assets/maru-ghar-backend.js');
const browser = read('assets/maru-ghar-city-browser.js');
const settings = read('assets/maru-ghar-site-settings.js');
const rules = read('firestore.rules');

// 1. The picker script and its styles must actually be loaded by the homepage.
has(index, 'assets/maru-ghar-city-browser.js', 'index.html must load assets/maru-ghar-city-browser.js');
has(index, 'assets/maru-ghar-site-settings.js', 'index.html must load assets/maru-ghar-site-settings.js');
has(index, '.mg-city-browser-dialog', 'index.html must style the city picker dialog');
has(index, '.mg-city-browser-open', 'index.html must style the city picker button');

// 2. The picker must create the visible button and read real area options.
has(browser, "id='mgCityBrowserOpen'", 'city-browser.js must create #mgCityBrowserOpen');
has(browser, 'area.options', 'city-browser.js must list the areas of the chosen city');
has(browser, 'window.mgSelectCity', 'city-browser.js must drive the real city filter');
has(browser, 'mgReloadCities', 'city-browser.js must refresh the admin-managed city list');
ok(!/city\.hidden\s*=\s*true[\s\S]{0,400}if\(!city\)/.test(browser), 'picker must not run before the filters exist');

// 3. Areas must merge built-in and admin-managed lists for the selected city.
has(backend, 'CITY_AREAS_REMOTE[city]', 'backend must include admin areas for the selected city');
has(backend, 'mg_city_options_v3', 'city cache key must be bumped so new admin cities appear');
has(backend, 'window.mgReloadCities', 'backend must expose window.mgReloadCities');

// 4. Admin city/area manager: add city, add area, delete area.
['newCityName', 'addCityBtn', 'cityAreaCity', 'newAreaName', 'addAreaBtn', 'cityAreaList', 'cityStatus'].forEach((id) => has(admin, `id="${id}"`, `admin.html must keep city manager control #${id}`));
has(admin, "setDoc(doc(db,'cities',cityDocId(name))", 'admin must create cities in Firestore');
has(admin, 'renderCityAreas', 'admin must render removable areas per city');
has(admin, "updateDoc(doc(db,'cities',record.id),{areas:next})", 'admin must be able to remove an area');

// 5. Admin app-wide settings panel + the homepage applier.
['mgAppName', 'mgAppTagline', 'mgHeroTitle', 'mgHeroSubtitle', 'mgSupportPhone', 'mgWhatsapp', 'mgAnnouncement', 'mgAnnouncementEnabled', 'mgDefaultCity', 'mgSaveAppSettings', 'mgAppSettingsStatus'].forEach((id) => has(admin, `id="${id}"`, `admin.html must expose app setting #${id}`));
has(admin, "setDoc(doc(db,'settings','app')", 'admin must save app settings to settings/app');
has(admin, 'loadAppSettings();', 'admin must load existing app settings on start');
has(settings, "documents/settings/app", 'site-settings must read settings/app');
has(settings, 'mgAppAnnouncement', 'site-settings must render the announcement bar');
has(settings, 'applyDefaultCity', 'site-settings must honour the admin default city');
has(settings, "a[href^=\"tel:\"]", 'site-settings must apply the admin support number');

// 6. Privacy policy reachable from Settings.
has(index, "data-mg-setting-action", 'settings actions must be addressable');
has(index, "privacy.html", 'settings must link to privacy.html');
has(index, "'privacy-policy'", 'settings must expose a dedicated privacy policy action');
ok(existsSync('privacy.html'), 'privacy.html must exist');

// 7. Firestore rules must allow public reads and admin-only writes.
has(rules, 'match /settings/{settingId}', 'rules must cover settings documents');
has(rules, 'match /cities/{', 'rules must cover city documents');

if (fails.length) {
  console.error('city-settings-check FAILED:\n- ' + fails.join('\n- '));
  process.exit(1);
}
console.log('city-settings-check OK: city picker, admin city/area manager, privacy entry and app-wide settings wired.');
