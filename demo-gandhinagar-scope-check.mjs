import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('./assets/maru-ghar-demo-showcase.js', import.meta.url), 'utf8');
assert.match(source, /const DEMO_CITY_SCOPE\s*=\s*['"]ગાંધીનગર['"]/,
  'demo showcase must declare Gandhinagar as the current launch scope');
assert.match(source, /for\s*\(let i=samples\.length-1;i>=0;i--\)\s*if\(String\(samples\[i\]\.city\|\|''\)\.trim\(\)!==DEMO_CITY_SCOPE\)samples\.splice\(i,1\)/,
  'demo samples outside Gandhinagar must be removed before rendering');
console.log('Gandhinagar demo-scope regression checks passed.');
