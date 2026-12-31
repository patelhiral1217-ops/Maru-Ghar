import fs from 'node:fs';
import assert from 'node:assert/strict';
for (const path of ['admin.html','www/admin.html']) {
 const source=fs.readFileSync(path,'utf8');
 assert.match(source,/MG_MEDIA_CLEANUP_KEY/);
 assert.match(source,/mgQueuePendingMediaCleanup\(list\)/);
 assert.match(source,/for\(let offset=0;offset<list.length;offset\+=50\)/,'large media sets must be sent in 50-item batches');
 assert.match(source,/mgRetryPendingMediaCleanup\(\)/);
 assert.match(source,/data\.skipped\|\|Number\(data\.failed\)>0/);
 assert.match(source,/ફાઇલ લિસ્ટિંગમાંથી દૂર થઈ, પરંતુ Cloudinary સફાઈ બાકી છે/);
 assert.match(source,/ખાનગી સંપર્ક દૂર થયા; Cloudinary માં/);
}
console.log('PASS: failed Cloudinary cleanup is persisted, retried by admin, and visibly reported.');
