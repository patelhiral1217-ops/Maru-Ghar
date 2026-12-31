import fs from 'node:fs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('./www/index.html');
const smart=read('./www/assets/maru-ghar-smart-hub.js');
const local=read('./www/assets/maru-ghar-local-discovery.js');
const backend=read('./www/assets/maru-ghar-backend.js');
const extras=read('./www/assets/maru-ghar-extras.js');
const rules=read('./firestore.rules');
const admin=read('./www/admin.html');
const settingsNeedles=[
  "mg_smart_tools_visible","mg_local_discovery_visible",
  "mg-smart-tools-visibility","mg-local-discovery-visibility"
];
for(const needle of settingsNeedles) assert.ok(html.includes(needle),`Settings is missing ${needle}`);
assert.ok(html.includes('assets/maru-ghar-smart-hub.js'), 'Smart hub script is not loaded');
assert.ok(html.includes('assets/maru-ghar-local-discovery.js'), 'Local discovery script is not loaded');
for(const id of ['mgSmartQuery','mgSmartVoice','mgSmartFind','mgInvestOutput']) assert.ok(smart.includes(id),`Smart hub control missing: ${id}`);
assert.ok(smart.includes("window.SpeechRecognition||window.webkitSpeechRecognition"),'Voice search must feature-detect browser speech support');
assert.ok(smart.includes("mg_smart_tools_visible"),'Smart hub does not honour Settings visibility');
assert.ok(local.includes("mg_local_discovery_visible"),'Local discovery does not honour Settings visibility');
assert.ok(local.includes("mg-local-discovery-visibility"),'Local discovery does not listen for Settings visibility changes');
assert.ok(local.includes("panel.hidden=localStorage.getItem('mg_local_discovery_visible')==='off'"),'Local discovery visibility does not follow the saved Settings preference');
assert.ok(local.includes('querySelectorAll(\'.property\')'),'Local insights must use live rendered listings');
assert.ok(backend.includes("article.dataset.pricenum=p.priceNum||''"),'Smart price matching expects listing price metadata');
assert.ok(backend.includes('data-s="offer"'),'Property detail is missing Make an Offer action');
assert.ok(backend.includes("b.dataset.s==='offer'"),'Make an Offer button is not wired');
assert.ok(extras.includes('window.mgCreateOffer=async listing=>'),'Customer Make an Offer workflow is missing');
assert.ok(extras.includes("kind:'offer',offerAmount:amount"),'Customer offer does not save amount and type');
assert.ok(rules.includes("request.resource.data.kind in ['site_visit', 'offer']"),'Firestore rules do not permit offer kind');
assert.ok(rules.includes('request.resource.data.offerAmount >= 1000'),'Firestore rules do not validate offer amount');
assert.ok(admin.includes("x.kind==='offer'?'💰 ખરીદદારની ઓફર: ₹'"),'Admin enquiry inbox does not show buyer offer amount');
assert.ok(html.includes('id="propertyPanorama"'),'Property form is missing 360 panorama upload');
assert.ok(html.includes('id="panoramaPreview"'),'360 panorama preview is missing');
assert.ok(backend.includes('function openPanorama(url,title)'),'Interactive 360 panorama viewer is missing');
assert.ok(backend.includes("gl_FragColor=texture2D(tex,uv)"),'360 viewer does not render equirectangular panorama');
assert.ok(backend.includes('ratio<1.8||ratio>2.2'),'360 upload must validate 2:1 panorama ratio');
assert.ok(backend.includes("data-s=\"panorama\""),'Property details do not expose 360 tour action');
assert.ok(backend.includes('p.panoramaUrl'),'360 tour action is not linked to listing data');
assert.ok(rules.includes("'panoramaUrl'"),'Firestore rules do not allow optional panorama URL');
assert.ok(rules.includes("data.panoramaUrl.matches('^https://res\\\\.cloudinary\\\\.com/"),'Firestore rules do not restrict panorama URL to Cloudinary');
for(const p of ['./www/assets/maru-ghar-smart-hub.js','./www/assets/maru-ghar-local-discovery.js','./www/assets/maru-ghar-backend.js','./www/assets/maru-ghar-extras.js']){
 const result=spawnSync(process.execPath,['--check',p],{encoding:'utf8'});
 assert.equal(result.status,0,`Syntax check failed for ${p}: ${result.stderr||result.stdout}`);
}
console.log('MARU GHAR smart tools, offer workflow and 360 tour checks passed.');
