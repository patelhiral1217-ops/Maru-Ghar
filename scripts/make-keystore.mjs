import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';

/* Creates an Android upload keystore for Maru Ghar and prints the three values
   that must be added as GitHub Actions secrets. The keystore file stays on your
   computer — never commit it (see .gitignore). */

const OUT = 'maru-ghar-upload.jks';
const ALIAS = 'marughar';

function hasKeytool() {
  const probe = spawnSync('keytool', ['-help'], { encoding: 'utf8' });
  return !probe.error;
}

if (fs.existsSync(OUT)) {
  console.error(`\n❌ ${OUT} પહેલેથી છે. તેને ખોટી ન કરવા માટે script અટક્યું.`);
  console.error('   જૂની key વાપરવી હોય તો નીચેની base64 લાઇન સીધી વાપરો:\n');
  console.log(`MARU_KEYSTORE_BASE64=${fs.readFileSync(OUT).toString('base64')}`);
  process.exit(0);
}

if (!hasKeytool()) {
  console.error(`
❌ Java (keytool) મળ્યું નહીં.

બે રસ્તા છે:
 1) Android Studio ઇન્સ્ટોલ કરો (સાથે Java આવે છે) અને ફરી \`npm run make-keystore\` ચલાવો.
 2) Android Studio → Build → Generate Signed Bundle / APK → Android App Bundle → Create new…
    વિગતવાર પગલાં: store/SIGNING-SETUP.md
`);
  process.exit(1);
}

const password = crypto.randomBytes(18).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
const dname = 'CN=Maru Ghar, OU=Mobile, O=Maru Ghar, L=Gandhinagar, ST=Gujarat, C=IN';

const args = [
  '-genkeypair', '-v',
  '-keystore', OUT,
  '-storetype', 'JKS',
  '-keyalg', 'RSA',
  '-keysize', '2048',
  '-validity', '10000',
  '-alias', ALIAS,
  '-storepass', password,
  '-keypass', password,
  '-dname', dname,
];

const res = spawnSync('keytool', args, { encoding: 'utf8' });
if (res.status !== 0) {
  console.error('❌ keytool નિષ્ફળ:\n' + (res.stderr || res.stdout));
  process.exit(1);
}

const b64 = fs.readFileSync(OUT).toString('base64');
fs.writeFileSync('keystore-base64.txt', b64);

console.log(`
✅ Upload keystore બની ગઈ: ${OUT}
   (આ ફાઇલ અને નીચેનો password કાયમ સાચવો. repo માં કમિટ ન કરો.)

──────────────────────────────────────────────
GitHub → Settings → Secrets and variables → Actions → New repository secret
──────────────────────────────────────────────

Name:  MARU_KEYSTORE_BASE64
Value: ${b64}

Name:  MARU_KEYSTORE_PASSWORD
Value: ${password}

Name:  MARU_KEY_ALIAS
Value: ${ALIAS}
──────────────────────────────────────────────

base64 લાંબી છે — તે keystore-base64.txt માં પણ સેવ થઈ છે (તે પણ કમિટ ન કરો).

પછી: GitHub → Actions → "Build Maru Ghar Android APK" → Run workflow
→ Maru-Ghar.apk (ફોનમાં ઇન્સ્ટોલ) + Maru-Ghar-PlayStore.aab (Play Console માં અપલોડ)
`);
