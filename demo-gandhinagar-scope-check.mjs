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
