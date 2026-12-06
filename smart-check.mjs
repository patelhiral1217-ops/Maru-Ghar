import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = fs.readFileSync('assets/maru-ghar-smart.js', 'utf8');

// Structural guards: the module must stay additive and must not touch existing features.
for (const marker of ['window.mgGetPropertyById', 'mgSimilarBlock', 'mgSmartMarket', 'mg-smart-style']) {
  assert.ok(src.includes(marker), `Smart module missing integration marker: ${marker}`);
}
for (const forbidden of ['signInWith', 'deleteDoc', 'addDoc(', 'setDoc(', 'firestore']) {
  assert.ok(!src.includes(forbidden), `Smart module must not write data or touch auth/Firestore: ${forbidden}`);
}
assert.ok(!/function\s+openDetails/.test(src), 'Smart module must not re-implement the existing detail renderer');

// Run the module headless with a minimal DOM stub and exercise the pure helpers.
const sandbox = {
  window: {},
  document: {
    readyState: 'complete',
    addEventListener() {},
    querySelectorAll() { return []; },
    querySelector() { return null; },
    getElementById() { return null; },
    createElement() { return { setAttribute() {}, appendChild() {}, style: {}, textContent: '' }; },
    head: { appendChild() {} },
    body: { appendChild() {} }
  },
  localStorage: { getItem() { return null; }, setItem() {} },
  setTimeout,
  console,
  Math,
  Number,
  String,
  JSON,
  Object,
  Array,
  isFinite,
  parseFloat,
  Intl
};
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const api = sandbox.window.mgSmartApi;
assert.ok(api, 'Module must expose window.mgSmartApi');

// ---- price parsing ----
assert.equal(api.parsePrice(2500000), 2500000);
assert.equal(api.parsePrice('₹25,00,000'), 2500000);
assert.equal(api.parsePrice('25 લાખ'), 2500000);
assert.equal(api.parsePrice('1.2 કરોડ'), 12000000);
assert.equal(api.parsePrice('₹75,000'), 75000);
assert.equal(api.parsePrice(''), 0);
assert.equal(api.parsePrice('સંપર્ક કરો'), 0);

// ---- area / rate ----
assert.equal(api.parseArea({ areaSqft: 1200 }), 1200);
assert.equal(api.parseArea({ areaSqm: 100 }), 1076);
assert.equal(api.pricePerSqft({ price: 6000000, areaSqft: 1200 }), 5000);
assert.equal(api.pricePerSqft({ price: 0, areaSqft: 1200 }), 0);

// ---- money formatting ----
assert.ok(api.money(2500000).includes('લાખ'), 'Lakh formatting');
assert.ok(api.money(12000000).includes('કરોડ'), 'Crore formatting');
assert.equal(api.money(0), '—');

// ---- similar properties ----
const base = { id: 'a', type: 'ફ્લેટ', purpose: 'વેચાણ', city: 'ગાંધીનગર', location: 'સેક્ટર 7', price: 5000000, areaSqft: 1000, bhk: '2 BHK' };
const list = [
  base,
  { id: 'b', type: 'ફ્લેટ', purpose: 'વેચાણ', city: 'ગાંધીનગર', location: 'સેક્ટર 7', price: 5200000, areaSqft: 1050, bhk: '2 BHK', createdMs: 10 },
  { id: 'c', type: 'દુકાન', purpose: 'ભાડે', city: 'અમદાવાદ', location: 'મણિનગર', price: 90000000, areaSqft: 400, bhk: '' },
  { id: 'd', type: 'ફ્લેટ', purpose: 'વેચાણ', city: 'ગાંધીનગર', location: 'સેક્ટર 7', price: 4900000, areaSqft: 980, bhk: '2 BHK', createdMs: 5 },
  { id: 'e', type: 'ફ્લેટ', purpose: 'વેચાણ', city: 'ગાંધીનગર', location: 'સેક્ટર 7', price: 5100000, areaSqft: 1010, closed: true }
];
const similar = api.similarProperties(base, list, 3);
assert.equal(similar.length, 2, 'Only meaningfully similar listings are returned (unrelated ones are dropped)');
assert.ok(!similar.some(p => p.id === 'a'), 'Never returns the base property');
assert.ok(!similar.some(p => p.id === 'e'), 'Never returns closed listings');
assert.ok(!similar.some(p => p.id === 'c'), 'Unrelated type/city/price scores zero and is dropped');
assert.equal(similar[0].id, 'b', 'Closest price/area/type match ranks first');
assert.equal(api.similarProperties(base, null).length, 0, 'No list means no suggestions');
assert.equal(api.similarProperties(null, list).length, 0, 'No base property means no suggestions');
assert.equal(api.similarProperties(base, list, 1).length, 1, 'Limit is respected');

// ---- locality insights ----
const insights = api.localityInsights([
  { id: '1', city: 'ગાંધીનગર', location: 'સેક્ટર 7', price: 5000000, areaSqft: 1000 },
  { id: '2', city: 'ગાંધીનગર', location: 'સેક્ટર 7', price: 6000000, areaSqft: 1000 },
  { id: '3', city: 'ગાંધીનગર', location: 'સેક્ટર 11', price: 9000000, areaSqft: 1500 },
  { id: '4', city: 'ગાંધીનગર', location: 'સેક્ટર 11', price: 0, areaSqft: 1500 },
  { id: '5', city: 'ગાંધીનગર', location: 'સેક્ટર 7', price: 4000000, areaSqft: 1000, closed: true }
], 6);
const sec7 = insights.find(r => r.area === 'સેક્ટર 7');
assert.ok(sec7, 'Sector 7 group exists');
assert.equal(sec7.listings, 2, 'Closed and priceless listings are excluded');
assert.equal(sec7.avgRate, 5500, 'Average rate is 5000 and 6000 per sqft');
assert.equal(sec7.minRate, 5000);
assert.equal(sec7.maxRate, 6000);
assert.equal(insights[0].listings, 2, 'Groups are ordered by listing count');

// ---- price index ----
const idx = api.priceIndex([{ price: 5000000, areaSqft: 1000 }, { price: 9000000, areaSqft: 1500 }, { price: 0, areaSqft: 100 }]);
assert.equal(idx.samples, 2, 'Only priced + sized listings are sampled');
assert.equal(idx.avgRate, 5500);
assert.equal(idx.minRate, 5000);
assert.equal(idx.maxRate, 6000);
const emptyIdx = api.priceIndex([]);
assert.equal(emptyIdx.samples, 0);
assert.equal(emptyIdx.avgRate, 0);
assert.equal(emptyIdx.medianRate, 0);

// ---- existing features untouched ----
const home = fs.readFileSync('index.html', 'utf8');
assert.ok(home.includes('assets/maru-ghar-smart.js'), 'Smart module must be loaded by index.html');
for (const keep of ['id="mgOpenCompare"', 'id="mgRecentlyViewed"']) {
  assert.ok(home.includes(keep), `Existing feature must remain in index.html: ${keep}`);
}
assert.ok(home.includes('assets/maru-ghar-polish.js'), 'EMI calculator module must stay loaded by index.html');
const polish = fs.readFileSync('assets/maru-ghar-polish.js', 'utf8');
assert.ok(polish.includes('emiGo') && polish.includes('mgEmiToggle'), 'Existing EMI calculator must remain intact');
const discovery = fs.readFileSync('assets/maru-ghar-discovery.js', 'utf8');
assert.ok(discovery.includes('compareIds'), 'Existing compare feature must remain intact');

console.log('SMART CHECK PASS — price parsing (lakh/crore), similar-property scoring, locality ₹/sqft insight, price index and additive-only integration.');
