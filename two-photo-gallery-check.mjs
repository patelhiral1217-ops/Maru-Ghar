import fs from 'node:fs';
import assert from 'node:assert/strict';
const backend=fs.readFileSync('assets/maru-ghar-backend.js','utf8');
const swipe=fs.readFileSync('assets/maru-ghar-swipe.js','utf8');
const demo=fs.readFileSync('assets/maru-ghar-demo-showcase.js','utf8');
const home=fs.readFileSync('index.html','utf8');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
assert.match(backend,/mg-preview-pair/);
assert.match(demo,/mg-demo-search-pair/);
assert.match(demo,/mg-demo-search-more/);
assert.match(backend,/data-mg-index/);
assert.match(backend,/extraPhotos>0/);
assert.match(backend,/openLb\(m,Number\.isInteger\(requested\)/);
assert.match(swipe,/closest\(target, '\.mg-preview-pair'\)/);
assert.match(home,/\.mg-slider \.mg-preview-pair/);
assert.match(home,/\.mg-slider\.has-preview\[data-cur="0"\] \.mg-track/);
assert.ok(pkg.scripts.test.includes('two-photo-gallery-check.mjs'));
for(const [source,mirror] of [['index.html','www/index.html'],['admin.html','www/admin.html'],['privacy.html','www/privacy.html'],['download.html','www/download.html'],['assets/maru-ghar-backend.js','www/assets/maru-ghar-backend.js'],['assets/maru-ghar-swipe.js','www/assets/maru-ghar-swipe.js']]){
 if(fs.existsSync(mirror)) assert.equal(fs.readFileSync(source,'utf8'),fs.readFileSync(mirror,'utf8'),source+' mirror must match');
}
console.log('PASS two-photo property-card preview, full-gallery entry, swipe surface and source/mirror checks');
