import fs from 'node:fs';
const rules = fs.readFileSync('firestore.rules', 'utf8');
const checks = [
  [rules.includes("'expiresOn'") && rules.includes("request.resource.data.expiresOn.matches") , 'Listing expiry date validation missing'],
  [rules.includes("request.auth.uid == 'yJYiuaUE3KXVLVuWqLyLRH5owQJ3'"), 'Fixed admin UID rule missing'],
  [rules.includes("match /listingVerifications/{verificationId}") && rules.includes('allow update, delete: if false;') && rules.includes('request.resource.data.note.size() >= 8'), 'Immutable verification audit rule missing'],
  [rules.includes("'createdAt', 'restoredAt'") && rules.includes('request.resource.data.restoredAt is timestamp'), 'Favorites backup-restore timestamp rule missing'],
  [rules.includes("request.resource.data.reviewedAt == request.time"), 'Review timestamp validation missing'],
  [rules.includes("data.mapLink.matches('^https://(www\\\\.)?google\\\\.com/maps/"), 'Google Maps URL allowlist missing'],
  [rules.includes("match /listingContacts/{listingId}") && rules.includes('allow list: if isAdmin();'), 'Private contact list restriction missing'],
  [rules.includes("match /users/{uid}/notifications/{notificationId}") && rules.includes('allow create, delete: if false;'), 'Customer notification write restriction missing'],
  [rules.includes("match /adminTokens/{token}") && rules.includes('allow read, write: if isAdmin();'), 'Admin push token restriction missing'],
  [!((rules.match(/function validCommon\(data\)\s*\{([\s\S]*?)\n    \}/)?.[1] || '').includes('ownerPhone')), 'Public listing must not accept ownerPhone'],
  [rules.includes('query rules are not filters') && rules.includes('run the Admin'), 'Legacy phone migration prerequisite comment missing'],
  [rules.includes("'createdAt', 'submitterUid', 'city'") && rules.includes("data.city == 'ગાંધીનગર'"), 'New listings must require Gandhinagar city'],
  [rules.includes(String.raw\`data.panoramaUrl.matches('^https://res\\.cloudinary\\.com/[^/]+/image/upload/.*$')\`), 'Optional panorama URL must use a complete Cloudinary HTTPS allowlist regex'],
  [rules.includes("resource.data.status == 'approved' && resource.data.city == 'ગાંધીનગર'"), 'Public approved listing reads must be Gandhinagar-only'],
  [rules.includes("request.resource.data.city == 'ગાંધીનગર'"), 'Admin listing city edits must stay in Gandhinagar'],
  [rules.includes("request.resource.data.name == 'ગાંધીનગર'") && rules.includes('allow delete: if false;'), 'City catalog writes must preserve Gandhinagar-only launch and historical city docs'],
  [rules.includes("request.resource.data.kind == 'site_visit'") && rules.includes("request.resource.data.visitDate is string") && rules.includes("request.resource.data.visitTime is string"), 'Site visit request validation missing'],
];
const failed = checks.filter(([ok]) => !ok);
if (failed.length) { console.error('FINAL FIRESTORE RULES CHECK FAILED'); failed.forEach(([, msg]) => console.error(' - ' + msg)); process.exit(1); }
console.log('FINAL FIRESTORE RULES STATIC CHECK PASS — ' + checks.length + '/' + checks.length);
)"), 'Optional panorama URL must use a complete Cloudinary HTTPS allowlist regex'],
  [rules.includes("resource.data.status == 'approved' && resource.data.city == 'ગાંધીનગર'"), 'Public approved listing reads must be Gandhinagar-only'],
  [rules.includes("request.resource.data.city == 'ગાંધીનગર'"), 'Admin listing city edits must stay in Gandhinagar'],
  [rules.includes("request.resource.data.name == 'ગાંધીનગર'") && rules.includes('allow delete: if false;'), 'City catalog writes must preserve Gandhinagar-only launch and historical city docs'],
  [rules.includes("request.resource.data.kind == 'site_visit'") && rules.includes("request.resource.data.visitDate is string") && rules.includes("request.resource.data.visitTime is string"), 'Site visit request validation missing'],
];
const failed = checks.filter(([ok]) => !ok);
if (failed.length) { console.error('FINAL FIRESTORE RULES CHECK FAILED'); failed.forEach(([, msg]) => console.error(' - ' + msg)); process.exit(1); }
console.log('FINAL FIRESTORE RULES STATIC CHECK PASS — ' + checks.length + '/' + checks.length);
