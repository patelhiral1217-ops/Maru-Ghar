import fs from 'node:fs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const fn=read('./functions/index.js');
const backend=read('./assets/maru-ghar-backend.js');
const smart=read('./assets/maru-ghar-smart-hub.js');
const rules=read('./firestore.rules');
const html=read('./index.html');

const start=fn.indexOf('exports.maruGharAiAssistant');
assert.ok(start>=0,'Secure AI callable function is missing');
const ai=fn.slice(start);
for(const needle of [
  "secrets: ['GEMINI_API_KEY']",
  "context.auth",
  "collection('listings')",
  "where('city', '==', 'ગાંધીનગર')",
  "if (d.status !== 'approved') return null;",
  "generativelanguage.googleapis.com",
  "gemini-2.5-flash",
  "maxOutputTokens: 700",
  "usedToday >= 30"
]) assert.ok(ai.includes(needle),`AI backend is missing: ${needle}`);
for(const needle of ['ownerPhone','ownerEmail','listingContacts','customerPhone']) {
  assert.ok(!ai.includes(needle),`AI prompt path must not expose private data: ${needle}`);
}
assert.ok(backend.includes("httpsCallable(aiFunctions,'maruGharAiAssistant'"),'Frontend is not connected to the callable AI function');
assert.ok(backend.includes('window.mgAskAi=async question'),'Frontend AI bridge is missing');
for(const id of ['mgAiToggle','mgAiPanel','mgAiQuestion','mgAiAsk','mgAiAnswer']) {
  assert.ok(smart.includes(id),`AI assistant UI control missing: ${id}`);
}
assert.ok(smart.includes('window.mgAskAi(question)'),'AI assistant UI does not invoke the backend');
for(const phrase of ['પ્રોપર્ટી શોધો','ભલામણ મેળવો','ભાવની માહિતી']) assert.ok(smart.includes(phrase),`AI quick action missing: ${phrase}`);
assert.ok(rules.includes('match /aiUsage/{uid}') && rules.includes('allow read, write: if false;'),'AI usage quota records must be server-only');
assert.ok(!/AIza[A-Za-z0-9_-]{30,}/.test(backend+smart),'AI provider key must never be embedded in client code');
for(const p of ['./functions/index.js','./assets/maru-ghar-backend.js','./assets/maru-ghar-smart-hub.js']) {
  const result=spawnSync(process.execPath,['--check',p],{encoding:'utf8'});
  assert.equal(result.status,0,`Syntax check failed for ${p}: ${result.stderr||result.stdout}`);
}
assert.equal(read('./assets/maru-ghar-backend.js'),read('./www/assets/maru-ghar-backend.js'),'www backend must match source');
assert.equal(read('./assets/maru-ghar-smart-hub.js'),read('./www/assets/maru-ghar-smart-hub.js'),'www Smart Hub must match source');
assert.equal(html,read('./www/index.html'),'www home page must match source');
assert.ok(html.includes('mg-mobile-card-readable-layout-20261230'),'Phone property card layout fix is missing');
assert.ok(html.includes('assets/maru-ghar-backend.js?v=20261230-ai1')&&html.includes('assets/maru-ghar-smart-hub.js?v=20261230-ai1'),'AI modules need fresh cache versions');
console.log('MARU GHAR AI CHECK PASS — authenticated callable, server-only Gemini secret, approved Gandhinagar listing context, private-data exclusion, quota limit, UI bridge and www mirrors.');
