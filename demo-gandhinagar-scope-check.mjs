import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('./assets/maru-ghar-demo-showcase.js', import.meta.url), 'utf8');
assert.match(source, /const DEMO_CITY_SCOPE\s*=\s*['"]ગાંધીનગર['"]/,
  'demo showcase must declare Gandhinagar as the current launch scope');
assert.match(source, /for\s*\(let i=samples\.length-1;i>=0;i--\)\s*if\(String\(samples\[i\]\.city\|\|''\)\.trim\(\)!==DEMO_CITY_SCOPE\)samples\.splice\(i,1\)/,
  'demo samples outside Gandhinagar must be removed before rendering');
console.log('Gandhinagar demo-scope regression checks passed.');

const backend = fs.readFileSync(new URL('./assets/maru-ghar-backend.js', import.meta.url), 'utf8');
assert.match(backend, /const LAUNCH_CITY\s*=\s*['"]ગાંધીનગર['"]/,
  'live property browsing must use Gandhinagar as the only launch city');
assert.match(backend, /const DEFAULT_CITIES=\[\[LAUNCH_CITY,'Gandhinagar'\]\]/,
  'the default city selector must not offer Ahmedabad or all-Gujarat');
assert.match(backend, /source\.filter\(c=>c&&String\(c\.name\|\|''\)\.trim\(\)===LAUNCH_CITY/,
  'admin-managed city catalog must not expose out-of-scope cities');
assert.match(backend, /where\('city','==',LAUNCH_CITY\)/,
  'live Firestore listing queries must always be restricted to Gandhinagar');
assert.match(backend, /city:LAUNCH_CITY/,
  'new property submissions must be saved under Gandhinagar only');
assert.match(backend, /currentCity=LAUNCH_CITY/,
  'manual city selection must not switch the launch app outside Gandhinagar');
console.log('Gandhinagar-only live listing scope checks passed.');

for (const path of ['./admin.html', './www/admin.html']) {
  const admin = fs.readFileSync(new URL(path, import.meta.url), 'utf8');
  assert.match(admin, /const DEFAULT_CITIES=\[\["ગાંધીનગર","Gandhinagar"\]\]/,
    'admin city catalog defaults must remain Gandhinagar-only');
  assert.match(admin, /customCities=snap\.docs\.map\(d=>\(\{id:d\.id,\.\.\.d\.data\(\)\}\)\)\.filter\(c=>c\.name==='ગાંધીનગર'\)/,
    'admin city management must show only Gandhinagar while preserving historical city docs');
  assert.match(admin, /if\(c!=='ગાંધીનગર'\)\{alert\('હાલ Maru Gharમાં માત્ર ગાંધીનગરની લિસ્ટિંગ મંજૂર છે\.'\);return\}/,
    'admin must not move listings to another city');
  assert.doesNotMatch(admin, /id="addCityBtn"/,
    'admin UI must not offer adding another city during the Gandhinagar-only launch');
}
console.log('Gandhinagar-only admin scope checks passed.');

const rules = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');
assert.match(rules, /'createdAt', 'submitterUid', 'city'/,
  'new listing documents must include city');
assert.match(rules, /data\.city == 'ગાંધીનગર'/,
  'Firestore must reject new listings outside Gandhinagar');
assert.match(rules, /resource\.data\.status == 'approved' && resource\.data\.city == 'ગાંધીનગર'/,
  'public listing reads must be restricted to Gandhinagar');
assert.match(rules, /request\.resource\.data\.city == 'ગાંધીનગર'/,
  'admin listing city edits must remain in Gandhinagar');
assert.match(rules, /request\.resource\.data\.name == 'ગાંધીનગર'/,
  'admin city catalog must only update Gandhinagar');
assert.match(rules, /allow delete: if false;/,
  'historic city documents must not be deleted during launch');
console.log('Gandhinagar-only Firestore security checks passed.');

const homeHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
assert.match(homeHtml, /<meta name="description" content="મારું ઘર — ગાંધીનગરમાં/,
  'website metadata must describe Gandhinagar-only coverage');
assert.match(homeHtml, /<p>ગાંધીનગરમાં ઘર, ફ્લેટ, દુકાન, પ્લોટ, ઓફિસ અને પી\.જી\. સરળતાથી શોધો\.<\/p>/,
  'homepage hero must not advertise all-Gujarat coverage');
assert.doesNotMatch(homeHtml, /<option value="અમદાવાદ">/,
  'hidden city selector must not retain Ahmedabad as a launch choice');
for (const path of ['./assets/maru-ghar-i18n.js', './assets/maru-ghar-i18n-complete.js']) {
  const language = fs.readFileSync(new URL(path, import.meta.url), 'utf8');
  assert.doesNotMatch(language, /Across Gujarat|All Gujarat|આખું ગુજરાત|આખા ગુજરાતમાં|ગાંધીનગર સહિત આખા ગુજરાતમાં/,
    'language dictionaries must not advertise all-Gujarat launch coverage');
}
const completeLanguage = fs.readFileSync(new URL('./assets/maru-ghar-i18n-complete.js', import.meta.url), 'utf8');
assert.match(completeLanguage, /const cityPairs=\[\['ગાંધીનગર','गांधीनगर','Gandhinagar'\],\['અમદાવાદ','अहमदाबाद','Ahmedabad'\]/,
  'city-name translations remain complete without enabling those cities in the launch selector');
console.log('Gandhinagar-only website copy and language checks passed.');
