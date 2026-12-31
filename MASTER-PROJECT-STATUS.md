# Maru Ghar — Master Project Status

**Snapshot date:** 21 November 2026
**Repository:** https://github.com/patelhiral1217-ops/Maru-Ghar
**Branch:** `appjet`
**Latest reported application-code commit:** `a54d9527ad1fe5c39c9324a33ed1831296421ccb`
**Latest reported branch HEAD:** `a54d9527ad1fe5c39c9324a33ed1831296421ccb`. See the current-state addendum at the end; older sections are historical baseline notes.
**Firebase project:** `maru-ghar-gandhinagar-8dbe4`
**Purpose of this file:** authoritative handoff so any future session (ChatGPT, AppJet or a human developer) can resume without re-discovering the project.

**Advertisement Manager:** a new feature was added on top of the swipe-fix work and the PR #99 branch state — see **section 14**. It is implemented and locally verified but **not merged and not deployed**.

> This snapshot is documentation only. No application code, Firebase
> configuration, Firestore rules, workflow or test was modified to produce it.

---

## 1. Snapshot identity and verification

| Item | Value |
|---|---|
| Branch | `appjet` |
| Last application-code commit | `2271058bf8cabfb9ed497089212b9da18b7e1fc3` |
| Last application-code short | `2271058` |
| Documentation commits on top | `MASTER-PROJECT-STATUS.md`, `RESTORE-GUIDE.md` — no code change |
| Commits on `appjet` | 163 |
| Commits on `main` | 51 |
| Relationship | `main` **is an ancestor** of `appjet` — history is linear, so a pull request shows only the swipe work |
| Code commits after `2271058` | **0** — every later commit on `appjet` adds documentation only |
| Working tree | clean |

### Latest GitHub Actions results (both green)

Checked against the GitHub API for commit `2271058b`:

| Workflow | Check name | Status | Conclusion |
|---|---|---|---|
| Maru Ghar Quality Checks | `checks` | completed | **success** |
| Validate Maru Ghar changes | `validate` | completed | **success** |

The previous commit `ce04267d` was also green on both workflows.
Documentation-only commits on top of `2271058` run the same two workflows and
change no application code.

> Historical note: both workflows were failing before commit `7e9fdc7`.
> See section 6 for the root cause and the fix.

---

## 2. What Maru Ghar is

A Gujarati-first real-estate marketplace for homes, bungalows, flats, shops,
offices, plots and commercial property — primarily serving Gandhinagar and
Gujarat. It is a static web application (no build step for the site itself)
backed by Firebase, plus Capacitor-based Android packaging and an Electron
desktop build.

### Public pages

| File | Purpose |
|---|---|
| `index.html` | Main site — property search, listings, demo showcase, submission form |
| `admin.html` | Admin panel — approvals, listing management, settings, verification audit |
| `download.html` | Android / desktop download page |
| `privacy.html` | Privacy policy |

### Language support

Gujarati (default), Hindi and English. Selectors, persisted language choice,
`lang` attribute handling and a cached translation scan are all covered by
tests. Owner-entered content is intentionally **not** translated.

### Core feature set

- Property listings with owner submission form (sequential steps, collapsed by default)
- Approval workflow: listings are pending until an admin approves them
- Photo galleries with **bidirectional swipe** (horizontal and vertical), Next/Previous
  controls and photo counters — on both demo and live listings
- Discovery filters: ₹1,000–₹50 crore price range, square-metre filter,
  photo/video filter, saved search, 3-property comparison
- Customer authentication: registration, login, logout, auth-state listener, account data
- Owner property status view (owner-only listing read rule)
- Verification audit: evidence prompt, explicit confirmation, atomic badge + audit write,
  admin-only audit read/create, immutable history
- Maps + WhatsApp sharing: trusted map hosts, hostile URL rejection, Indian mobile
  normalization, invalid-number blocking, safe external WhatsApp launch
- Notifications: retry-idempotent price-drop alerts, wishlist targeting, bounded
  Firestore batches, UID-private access, read-only customer updates, admin FCM registration
- Advertisement slots: present but **hidden by default**; no fake publisher ID is loaded
- OTA update module for the Android app (HTTPS manifest on Firebase Hosting)
- Master admin controls

---

## 3. Repository map

```
.
├── index.html, admin.html, download.html, privacy.html   # the four pages
├── assets/                       # 42 entries: JS modules, CSS, images/
│   ├── maru-ghar-swipe.js        # the bidirectional swipe module (core of PR #99)
│   ├── maru-ghar-backend.js      # data layer
│   ├── maru-ghar-demo-showcase.js
│   ├── maru-ghar-admin-*.js/css  # admin panel modules
│   ├── maru-ghar-i18n*.js        # translation engines
│   └── images/                   # property photos (house, bungalow, flat, shop,
│                                 # office, plot, commercial)
├── www/                          # 10 entries — generated copy served by Capacitor/Firebase
│   └── assets/                   # mirrors of assets/ produced by scripts/copy-web.mjs
├── firebase-config.js            # public Firebase web config (client identifiers only)
├── firebase.json                 # Hosting/Firestore/Functions targets
├── .firebaserc                   # project alias → maru-ghar-gandhinagar-8dbe4
├── firestore.rules               # security rules (12/12 checks pass)
├── firestore.indexes.json        # composite indexes
├── google-services.json          # Android Firebase client config (public client keys only)
├── manifest.webmanifest          # PWA manifest
├── capacitor.config.json         # Android shell configuration
├── functions/                    # Cloud Functions (Node 22)
│   ├── index.js
│   ├── free-notification-worker.js
│   └── package.json
├── desktop/                      # Electron desktop app
│   └── main.cjs                  # BrowserWindow, sandbox + contextIsolation,
│                                 # setWindowOpenHandler, will-navigate guard
├── scripts/
│   ├── copy-web.mjs              # source → www mirroring
│   ├── hosting-preflight.mjs
│   └── maru-ghar-ota.js
├── *.mjs                         # 16 test/verification scripts (see section 5)
├── package.json / package-lock.json
└── .github/workflows/            # 7 workflows (see section 7)
```

### Important: the Android project is not committed

There is **no `android/` directory in the repository**. The Capacitor Android
project is generated at build time inside `.github/workflows/android-apk.yml`.
`capacitor.config.json` is the source of truth for that shell. Any session that
expects to find a pre-generated `android/` folder should run `npx cap add android`
instead.

---

## 4. Complete project history

### Phase 1 — Repository audit (read-only)

Full structural review: branch layout, page inventory, Firebase configuration,
Firestore rules, security posture. No files modified.

### Phase 2 — Deep functional audit

Reviewed every page, button, navigation path, login/registration, listing form,
search filters, city/area selection, admin panel, approval workflow, photo
uploads, Firebase integration, Firestore rules, notifications, maps, WhatsApp
sharing and mobile responsiveness. Reported working / partial / broken features,
security risks and Firebase deployment gaps, clearly separating source-code
inspection from browser- or live-Firebase-verified behaviour.

### Phase 3 — Assets and homepage slider

Added local property photography for every property type, made the homepage
"આપણું સપનું ઘર તથા વ્યવસાય માટે યોગ્ય જગ્યા" slider auto-advance with working
Previous/Next controls, and checked both mobile and desktop layouts.

### Phase 4 — Swipe bug (the core of PR #99)

**Reported bug:** property photo galleries would not swipe left/right on Android.
Earlier attempts using Pointer Events and Touch Events had not solved it.

**Actual root cause:** conflicting gesture handling and CSS `touch-action` values
between the gallery surface, the page scroll container and image dragging. The
fix landed as `assets/maru-ghar-swipe.js` — a single gesture module with correct
`touch-action: pan-y` on slides, pointer capture, propagation control and slider
transform ownership, so horizontal swipe no longer fights vertical page scroll.
Next/Previous buttons and counters were verified to still work and the Next
control is confirmed not to be covered by the slider.

Both demo and live galleries are covered. Vertical navigation is preserved where
it is intentionally supported (admin can choose vertical or horizontal as the
saved photo direction).

### Phase 5 — Rebase onto latest `main`

`appjet` had drifted (28 ahead / 59 behind). It was updated onto
`main@5066dfc` while preserving every newer `main` feature, restoring the
`master-admin-check` test in `package.json`, and restoring the Electron /
electron-builder dependencies plus the desktop build configuration. Conflicts
were resolved without overwriting newer `main` work, `www` was regenerated, and
the full original test suite plus the new swipe tests were run. History is
linear, so the PR shows only the swipe-related work.

### Phase 6 — GitHub Actions failure fix (`7e9fdc7`)

**Both failing checks had a single shared root cause.** `swipe-check.mjs`
hardcoded AppJet sandbox paths:

```js
require('/opt/appjet/browser/node_modules/playwright/index.js')
// plus a fixed Chromium build under /opt/appjet/browser-binaries/
```

Those paths do not exist on GitHub's `ubuntu-latest` runners, so the script
exited with `MODULE_NOT_FOUND`. Because **both** workflows end with `npm test`
(whose final step is `node swipe-check.mjs`), one defect failed both
`Maru Ghar Quality Checks / checks` and `Validate Maru Ghar changes / validate`.
The failure was reproduced locally by hiding `/opt/appjet` with `unshare -m`.

A second, latent defect surfaced during the fix: `package-lock.json` contained
**no `electron` or `electron-builder` entries** despite `package.json` requiring
them, so `npm ci` could never have succeeded.

Fix (5 files, no test weakened or removed):

| File | Change |
|---|---|
| `swipe-check.mjs` | Portable Playwright resolution (`playwright` → `playwright-core` → sandbox fallback) and `chromeExecutable()` trying `MG_CHROME_PATH`, sandbox, ms-playwright cache, system Chrome, then `chromium.executablePath()`; clear error instead of `MODULE_NOT_FOUND` |
| `package.json` | Added devDependency `playwright ^1.65.1` |
| `.github/workflows/quality-checks.yml` | `npm install` + `npx playwright install --with-deps chromium` before `copy-web` |
| `.github/workflows/validate-pr.yml` | Same Chromium install after its `npm install` |
| `package-lock.json` | Regenerated, restoring the missing electron entries |

### Phase 7 — Dependency security fix (`2271058`, current HEAD)

The dependency scan reported **7 blocking HIGH findings**, all in
`electron@39.8.10`:

- `GHSA-9qh4-3jw8-366w`
- `GHSA-gr2m-v5gq-v685`
- `GHSA-hq2x-r82h-9wj4`

These had been **invisible** because the lockfile contained no electron entry at
all. Latest stable Electron was 45.4.1, so the supported window is 43/44/45 and
41/42 are already end-of-life. Electron was raised to `^43.8.12` — the lowest
**supported** release that clears all three advisories (43.4.1+ required).

Desktop configuration was left intact: same `appId`, `productName`, `nsis`
target, `desktop:win` script, `electron-builder 26.18.0` and `desktop/main.cjs`,
which uses only stable `BrowserWindow` / `setWindowOpenHandler` / `will-navigate`
APIs.

Result: dependency scan **0 high/critical** across 299 packages.

---

## 5. Test inventory

`npm test` runs 16 scripts in sequence. All pass at this snapshot.

| # | Script | Coverage |
|---|---|---|
| 1 | `smoke-check.mjs` | 34 required files, JSON/JS syntax, inline modules, www sync, admin features, security-rule markers |
| 2 | `i18n-check.mjs` | Selectors, persisted language, page `lang`, privacy/download dictionaries, www mirrors |
| 3 | `i18n-coverage-check.mjs` | All extracted static Gujarati UI text translates to Hindi/English |
| 4 | `i18n-dom-regression-check.mjs` | Language switching uses cached text; owner content unchanged |
| 5 | `ui-regression-check.mjs` | Shared dictionaries across all four pages; property panel open/close |
| 6 | `discovery-check.mjs` | ₹1,000–₹50 crore range, sqm filter, collapsed controls, photo/video filter, saved search, comparison |
| 7 | `ads-check.mjs` | Hidden ad slots; no fake publisher ID |
| 8 | `customer-auth-check.mjs` | Registration, login, logout, auth listener, owner status view, owner-only rule, error mappings, `file://` guard |
| 9 | `verification-audit-check.mjs` | Evidence prompt, atomic badge+audit write, admin-only audit access, immutable history |
| 10 | `maps-whatsapp-check.mjs` | Trusted map hosts, hostile URL rejection, Indian mobile normalization, safe external launch |
| 11 | `notifications-audit-check.mjs` | Retry-idempotent price drops, approved-listing guard, wishlist targeting, UID-private access, FCM markers |
| 12 | `final-firestore-rules-check.mjs` | 12/12 rule assertions |
| 13 | `firebase-deploy-preflight.mjs` | Target project, rules/index paths, Node 22 Functions source, privacy guards, required functions |
| 14 | `ota-check.mjs` | 7 OTA assertions (HTTPS manifest, host restriction, apply-at-next-launch, workflow wiring) |
| 15 | `master-admin-check.mjs` | 14/14 master-admin assertions |
| 16 | `swipe-check.mjs` | 25 assertions — demo + live galleries, horizontal and vertical swipe, counters, slider transform, Next/Previous not covered |

`npm run test:swipe` runs only the swipe check.

**What these tests are not:** most are static/source-level checks, not browser E2E
or live-Firebase proof. `swipe-check.mjs` is the one that drives a real Chromium
instance, and even that is automation — not a physical Android device.

---

## 6. Current status: PR #99

| Field | Value |
|---|---|
| Number | **#99** |
| Title | Fix bidirectional property photo swipe on mobile |
| URL | https://github.com/patelhiral1217-ops/Maru-Ghar/pull/99 |
| State | **open** |
| Draft | no |
| Merged | **no** |
| Mergeable | **yes** — `mergeable_state: clean` |
| Head | `appjet` @ `2271058b` |
| Base | `main` |
| Commits in PR | 42 |
| Changed files | 24 |
| Diff | +5,813 / −121 |
| CI | both checks green |

**PR #99 has deliberately not been merged.** Do not merge it without the owner's
explicit approval. Do not deploy.

---

## 7. Workflows

| Workflow | Trigger | Purpose |
|---|---|---|
| `quality-checks.yml` | push / PR | `Maru Ghar Quality Checks` — install, Chromium, `copy-web`, `npm test` |
| `validate-pr.yml` | pull request | `Validate Maru Ghar changes` — same gate for PRs |
| `android-apk.yml` | push / manual | Generates the Capacitor Android project and builds the APK |
| `windows-exe.yml` | push to `main` | Electron NSIS installer build |
| `deploy-firebase.yml` | push / manual | Firebase Hosting + rules deployment |
| `deploy-firebase-manual.yml` | manual | Manual deployment entry point |
| `free-notifications.yml` | scheduled | Free notification worker |

---

## 8. Firebase configuration status

### Present and committed (no secrets)

- `.firebaserc` → `maru-ghar-gandhinagar-8dbe4`
- `firebase.json` → Hosting/Firestore/Functions targets
- `firestore.rules` → 12/12 static assertions pass
- `firestore.indexes.json`
- `firebase-config.js` → public web config (`apiKey`, `authDomain`, `projectId`,
  `storageBucket`, `messagingSenderId`, `appId`) plus public Cloudinary
  `cloudName`/upload presets and ad-slot settings
- `google-services.json` → Android client config (public client identifiers)
- `functions/` → Node 22 Cloud Functions source

These values are **public client identifiers**, which is normal for Firebase web
and Android apps — they are not server secrets. No service-account key, private
key, `.env` file or token is present in this backup.

### Still requiring the owner's Firebase console access

1. **Deploy the current rules** — `firestore.rules` and `firestore.indexes.json`
   must be deployed to `maru-ghar-gandhinagar-8dbe4`; the local preflight does not
   compile or deploy them.
2. **Enable Authentication providers** (Email/Password at minimum) and add the
   production host to Authorized Domains.
3. **Deploy Cloud Functions** — `functions/` has never been verified against the
   live project from here.
4. **Firebase Hosting deploy** — not performed in this task.
5. **FCM** — web push requires a VAPID key and registered service worker in the
   console.
6. **Storage rules** — confirm bucket rules for photo uploads.
7. **Cloudinary** — upload presets must exist and be unsigned/signed as intended.

---

## 9. Dependency security status

| Metric | Value |
|---|---|
| Packages checked | 299 |
| High / critical | **0** |
| Blocking findings | **0** |
| Moderate (non-blocking) | 2 — `minimatch` 9.0.9 and 10.2.6 (fixed in 11.0.1) |

The two `minimatch` findings come from electron-builder's build-time toolchain,
not shipped application code. Force-pinning `minimatch@11` across those
transitive dependencies risks breaking the Windows installer build, so they were
reported rather than force-pinned.

The scan covers resolved npm dependencies only. It does not prove source-code
security, authorization correctness, or that Firestore rules were deployed.

---

## 10. Completed work

1. Repository audit and deep functional audit of all pages and features.
2. Local property photos for every property type added to `assets/`.
3. Homepage slider auto-advance plus working Previous/Next.
4. Root-caused and fixed Android photo-swipe failure (`assets/maru-ghar-swipe.js`).
5. Preserved vertical photo navigation and admin-selectable swipe direction.
6. Verified Next/Previous buttons and counters on demo and live galleries.
7. Rebased `appjet` onto latest `main` with no feature loss; restored
   `master-admin-check`, Electron deps and desktop build config.
8. Regenerated `www` from source.
9. Fixed both GitHub Actions failures at their shared root cause.
10. Restored the missing electron/electron-builder lockfile entries.
11. Cleared all 7 blocking HIGH dependency advisories via Electron 43.8.12.
12. All 16 test scripts passing; both workflows green.
13. Opened PR #99 (unmerged) for owner review.

---

## 11. Pending work

| # | Item | Owner action needed |
|---|---|---|
| 1 | Merge PR #99 into `main` | Owner approval required — do not merge unilaterally |
| 2 | Deploy Firestore rules + indexes to `maru-ghar-gandhinagar-8dbe4` | Firebase console / CLI credentials |
| 3 | Deploy Cloud Functions | Firebase credentials + billing if required |
| 4 | Firebase Hosting deployment | Firebase credentials |
| 5 | Enable Auth providers + authorized domains | Firebase console |
| 6 | Configure FCM VAPID key | Firebase console |
| 7 | Verify Storage bucket rules for uploads | Firebase console |
| 8 | Build and verify the Electron 43 Windows EXE | `windows-exe.yml` runs only on push to `main`; not yet exercised with Electron 43 |
| 9 | Real Android device swipe test | Physical device — automated Chromium is not equivalent |
| 10 | Optionally resolve the 2 moderate `minimatch` advisories | Risk to the installer build; needs testing |
| 11 | Deploy the updated `firestore.rules` so the new `advertisements` block exists in `maru-ghar-gandhinagar-8dbe4` | Firebase console / CLI credentials. Until then the Advertisement Manager panel cannot read or write ads in production |
| 12 | Review and approve the Advertisement Manager (section 14) | Owner approval — nothing was merged or deployed |

---

## 12. Known limitations of this snapshot

1. Swipe behaviour is verified by automated Chromium automation, **not** a
   physical Android device.
2. The Electron 43 Windows installer was **not** built here — native desktop
   builds are outside this environment, and `windows-exe.yml` only runs on pushes
   to `main`.
3. `android/` is generated in CI; the APK was not rebuilt in this task.
4. Firestore rules were statically checked, not compiled in the emulator or
   deployed to the live project.
5. Firebase, Functions and Hosting were **not** deployed in this task.
6. Most test scripts are static source assertions, not browser E2E.
7. The dependency scan reflects the advisory snapshot at scan time.

---

## 13. Backup contents

`MARU-GHAR-MASTER-BACKUP-21-NOV-2026.zip` contains:

- the complete tracked repository at `2271058` (166 tracked files), plus this file and `RESTORE-GUIDE.md`
- all four pages, `www/`, `assets/` including `assets/images/`, and the admin panel
- Firebase config, `firestore.rules`, `firestore.indexes.json`, `firebase.json`
- `functions/`, `desktop/` (Electron), `capacitor.config.json` and `google-services.json`
- all 17 test scripts and every configuration file
- the Advertisement Manager: `assets/maru-ghar-ad-constants.js`, `maru-ghar-ad-manager.js`, `maru-ghar-ad-manager.css`, `maru-ghar-ad-manager-admin.js`, `maru-ghar-ad-manager-admin.css` and `ads-manager-check.mjs`
- the full `.git` history, so the repository can be restored with complete history
- `MASTER-PROJECT-STATUS.md` (this file) and `RESTORE-GUIDE.md`

Deliberately excluded: `node_modules/` (15 MB of installable dependencies —
restore with `npm ci`), and any file that would contain a secret (none exist in
the repository).

---

## 14. Advertisement Manager (added 21 November 2026)

**Status: implemented and verified locally. NOT merged into `main`. NOT deployed.**

The user's instruction for this feature was explicit: preserve every existing
feature and the PR #99 work, and do not merge or deploy. Both were respected —
no pull request was created or merged and no Firebase/Hosting deployment ran.

### 14.1 Where it lives

| File | Role |
|---|---|
| `assets/maru-ghar-ad-constants.js` | Shared contract: 7 placements, 5/10/15/30/60 s presets, 3–300 s bounds, size/type limits, and the pure helpers `parseAdDuration`, `validateAdMedia`, `isSafeClickUrl`, `isAdLive`, `sortAds`, `toMillis`, `localInputToDate`, `dateToLocalInput` |
| `assets/maru-ghar-ad-manager-admin.js` | Admin panel controller: Cloudinary upload, create/edit/delete/replace, preview, enable/disable |
| `assets/maru-ghar-ad-manager.js` | Public renderer: reads live ads, rotates them, mounts them in the selected placements |
| `assets/maru-ghar-ad-manager.css` | Public styles (`touch-action: pan-y`, inline flow, responsive, reduced-motion) |
| `assets/maru-ghar-ad-manager-admin.css` | Admin panel styles |
| `admin.html` | New `#mgAdManagerPanel` section inside the existing `#adminMain` dashboard |
| `index.html` | Five ad mount points plus the module/style tags |
| `firestore.rules` | New `advertisements` block (section 14 of the rules file) |
| `scripts/copy-web.mjs` | Ships the five new assets into `www/` |
| `ads-manager-check.mjs` | 174 assertions covering this feature |
| `package.json` | `ads-manager-check.mjs` appended to the existing `npm test` chain |

### 14.2 Requirements coverage

| # | Requirement | How it is met |
|---|---|---|
| 1 | Image ads (JPG/PNG/WebP) | Cloudinary upload, MIME checked against a whitelist, 8 MB cap |
| 2 | Video ads (MP4) | Same path with the video preset, 25 MB cap |
| 3 | Placement selection | 7 predefined placements: homepage top, homepage middle, between listings, search results, property details, city page, offers/schemes |
| 4 | Independent duration | `durationSeconds` is stored per advertisement |
| 5 | Custom duration | 5/10/15/30/60 s presets plus a custom field, clamped to 3–300 s and rounded to whole seconds |
| 6 | Start and expiry dates | `startAt` / `expiryAt` timestamps, validated so expiry is after start |
| 7 | Enable/disable | `enabled` flag, also enforced by the Firestore rules |
| 8 | Priority and order | `priority` then `order`, applied by `sortAds` |
| 9 | Optional click-through URL | `clickUrl`, accepted only for `http(s)`; `javascript:`/`data:` rejected |
| 10 | Preview before publishing | In-panel preview of the selected media with its placement and duration |
| 11 | Edit / delete / replace | Firestore `updateDoc` / `deleteDoc`, plus file replacement |
| 12 | Mobile and desktop | Responsive CSS; a `position: fixed` overlay is explicitly forbidden |
| 13 | Video autoplay muted + fallback | `muted playsinline controls`; a rejected `play()` falls back to visible controls instead of a silent failure |
| 14 | Never blocks photo swipes | The renderer registers **no** touch/pointer listeners and the CSS uses `touch-action: pan-y`, so the property galleries keep full ownership of horizontal gestures |
| 15 | Existing architecture, no secrets | Cloudinary unsigned presets and Firebase, matching the project; no credential is written into source |

### 14.3 Display behaviour

- Only `enabled == true` documents are queried, and the start/expiry window is
  evaluated on the client. The rules deliberately contain **no** `request.time`
  comparison in the read rule: rules are not filters, so a date comparison there
  would reject the whole list query.
- Multiple ads in one placement rotate by `priority`/`order`, and rotation stops
  after 3 cycles so the page is not turned into a slideshow.
- Rotation pauses when the tab is hidden or the slot leaves the viewport.
- Expired or disabled ads are never rendered.

### 14.4 Verification actually performed

- `node ads-manager-check.mjs` → **PASS, 174 assertions**.
- `npm test` → **PASS**, all 17 chained checks, including every pre-existing
  check (smoke, i18n structure/coverage/DOM, UI regression, discovery, AdSense
  slots, customer auth, verification audit, maps/WhatsApp, notifications,
  Firestore rules 12/12, Firebase preflight, OTA, master-admin 14/14 and the
  Android swipe suite).
- `www/` was regenerated with `node scripts/copy-web.mjs`.

### 14.5 Limitations of this feature's verification

1. Not exercised against live Firestore or Cloudinary, and no ad was uploaded —
   that needs the deployed rules and real admin credentials.
2. Not tested on a physical Android device; gesture isolation is proven by the
   automated Chromium swipe suite.
3. The `advertisements` rules block is only deployed when the owner deploys
   `firestore.rules` (pending work item 11).
4. The feature is present on `appjet` only; `main` and PR #99 are untouched.


---

## 15. Current-state addendum — 21 November 2026, 20:17 IST

This section supersedes older commit counts, feature-status statements and
backup references above wherever they conflict.

### Live GitHub state checked during handoff

- Repository: `patelhiral1217-ops/Maru-Ghar`
- Branch: `appjet`
- Latest reported HEAD: `a54d9527ad1fe5c39c9324a33ed1831296421ccb`
- GitHub compare API: `appjet` is **63 commits ahead and 0 behind** `main`.
- The merge base is the current `main` tip `5066dfc3077c560402a0a15b7b966b38a59afc89`.
- PR #99 is still the existing open PR from `appjet` into `main`; it is
  unmerged. Its scope now includes the Advertisement Manager as well as swipe
  work. Do not assume the PR description has been updated.
- GitHub Actions for HEAD `a54d9527`: both latest PR workflows completed with
  conclusion `success`: Quality Checks run `44915091402` and Validate run
  `44915091335`.

### Advertisement Manager — current reported implementation

The feature is reported complete on `appjet`: 7 placements; JPG/PNG/WebP
images up to 8 MB; MP4 videos up to 25 MB; per-ad duration presets plus custom
3–300 seconds; start/expiry window; enabled flag; priority/order; optional
HTTP(S) click URL; admin preview/edit/delete/replace; responsive layout;
muted video playback with controls/fallback; rotation capped at three cycles;
visibility/IntersectionObserver pausing. It registers no touch/pointer
listeners, preserving the property-photo swipe handlers.

The reported feature test passed 174 assertions and `npm test` passed all 17
chained checks, including the Android-emulated swipe suite (26 assertions).
These are reported automated checks, not a physical-device or live-service
verification.

### Current outstanding owner/deployment steps

1. Review and merge PR #99 only after owner approval.
2. Deploy updated `firestore.rules` to Firebase project
   `maru-ghar-gandhinagar-8dbe4`; until then production Firestore does not have
   the new `advertisements` rules.
3. Confirm Cloudinary unsigned upload presets and test a real admin image/video
   upload against live services.
4. Deploy Firebase Hosting only after merge and approval.
5. Test on a physical Android phone and verify the actual deployed website.
6. Rebuild a fresh Master Backup ZIP from this exact HEAD, then verify ZIP
   integrity and SHA-256. The previously supplied 21-Nov backup is an older
   snapshot and must not be represented as containing commit `a54d9527`.

No PR merge, Firestore deployment, Hosting deployment, or fresh backup archive
was performed as part of this status update.


---

## 16. Current-state audit addendum — 22 November 2026, 09:09 IST

This addendum supersedes conflicting statements in sections 6–15 above.

### Authoritative branch and merged work
- Active production/source branch: `main`.
- PR #99 (bidirectional photo swipe + Advertisement Manager) was merged on
  21 November 2026 at 14:51 UTC; merge commit:
  `95502140e3c4fcc5064d005a61073d980c21e9c8`.
- The earlier statement that PR #99 was still open/unmerged is obsolete.
- Latest audited main HEAD at this snapshot: `117c38ca8a70c6b9ba2fe414189c16406a6b6553`.
- Firebase project: `maru-ghar-gandhinagar-8dbe4`.

### Verified GitHub Actions on main
- Quality Checks run `44983683923`: **success** on `117c38ca`.
- Firebase Hosting Deploy run `44983683931`: **success** on `117c38ca`.
- The Hosting job rebuilt `www/` from the root source, deployed Hosting, compiled and
  deployed Firestore rules, and deployed Firestore indexes. Cloud Functions deployment
  was skipped because no Functions source had changed.
- The Android APK run `44983683943` was still **in progress** at snapshot time.
  Earlier run `44982631291` succeeded on `853c4878`; it produced a test APK
  signed with a generated debug key because a permanent release signing keystore
  was not available. It is not a Play Store production-signed APK.
- Latest public site:
  https://maru-ghar-gandhinagar-8dbe4.web.app/
- GitHub Actions:
  https://github.com/patelhiral1217-ops/Maru-Ghar/actions

### Latest code changes in this audit
- Removed the older duplicate header-photo rotation script that competed with the
  newer hard-fix controller. The retained controller advances loaded header images
  every 3 seconds. Regression assertion passed in Quality Checks run
  `44983683923`.
- Kept the main demo search integration: five built-in Gandhinagar sample records
  are present; demo records are labelled and use local category-photo assets
  (`assets/images/`) where configured.
- Kept the search scroll-restoration code and its source-level regression assertion.
- The deployed Hosting version includes the above source because the successful
  Hosting job rebuilt `www/` from root files.

### Automated checks actually observed passing
The latest Quality Checks log reported passes for: smoke/file integrity; Gujarati,
Hindi and English structure/coverage/DOM speed; demo/grid/settings regression;
two-direction property layout; mobile search source regression; Admin-selected
photo direction; bidirectional swipe; Android Pointer Events swipe; vertical
scroll + horizontal photo gesture separation; demo property search source check;
discovery filters/compare; ads and Advertisement Manager (174 assertions);
customer-auth static audit; verification audit; maps/WhatsApp; notification audit;
Firestore rules static checks (12/12); Firebase deploy preflight; OTA checks;
Master Admin checks (14/14); and Chromium swipe assertions for demo/live galleries.

### Still NOT proven by these checks
1. The search-scroll test is a source/regression assertion, not a complete live
   mobile search journey. The user's reported page-jump issue remains pending
   confirmation on a physical Android phone.
2. Five Gandhinagar demo records and their local photo mappings are present in
   source; the actual live phone display of all five cards still needs visual
   confirmation.
3. Header rotation has one controller and passes its code-level regression check;
   visual rotation on the user's phone still needs confirmation.
4. Swipe tests run in automated Chromium emulating Android gestures, not on the
   owner's physical phone.
5. Customer registration/login, owner listing upload, actual Cloudinary photo/video
   upload, Admin approve/reject/delete, and customer contact must still be exercised
   against the live Firebase project with real test accounts.
6. Cloudinary preset names `marughar_images` and `marughar_videos` exist in source
   configuration; their actual dashboard existence, unsigned-upload permissions,
   and file limits have not been verified from the Cloudinary console.
7. Firebase Authentication provider settings and authorized domains, FCM/VAPID
   configuration, and any required deployed Functions behavior still need live
   console/service verification.
8. The APK produced without the permanent signing secrets is a test/debug-signed
   build, not a release-ready Play Store package.

**Completion rule:** do not mark Maru Ghar fully complete until the above live
service and physical-device checks are completed. A passing CI run is not equivalent
to a complete mobile/Firebase end-to-end acceptance test.

---

## 17. Current audit — 28 December 2026 (PR #103)

This is the newest audit snapshot. It supersedes earlier branch/PR/build statements where they conflict.

### Source and live deployment state

- Working branch: `work/maru-gallery-two-photo-shorts-2026-12-28`.
- Pull request: #103, open Draft, mergeable; **not merged**.
- At audit time the branch was 40 commits ahead of `main`, 0 behind.
- Latest live `main` commit observed: `ea70474ec01c1bd98999490348d8c3aeda61304a`.
- Firebase Hosting deployment run `49813867986` completed successfully on 16 December 2026. It rebuilt `www/`, ran the full validation suite, deployed Hosting, Firestore security rules and Firestore indexes.
- Cloud Functions deployment was **skipped** by that deployment. The workflow requires repository variable `DEPLOY_CLOUD_FUNCTIONS=true` and Cloudinary server credentials before it will deploy Functions.
- The current PR's two-photo gallery, Shorts and Android/Windows workflow changes are **not live** until the owner approves merge and a deployment occurs.

### Present in source and covered by automated checks

| Feature | Source/test evidence | Verification level |
|---|---|---|
| Two side-by-side property photo previews; `+N Photos` entry into full gallery | `two-photo-gallery-check.mjs`; live + demo renderer markers | Static regression assertions |
| Full gallery counter, next/previous, swipe integration | `swipe-check.mjs`, `two-photo-gallery-check.mjs` | Automated Chromium/Playwright |
| Separate horizontal Shorts rail from approved listing videos | `shorts-feed-check.mjs`; video controls and property navigation markers | Static regression assertions |
| Price ₹1,000–₹50 crore; square-metre and media filters | `discovery-check.mjs` | Static regression assertions |
| Saved searches and comparison of up to 3 listings | `discovery-check.mjs` | Static regression assertions |
| Recently viewed properties | `smoke-check.mjs` | Static regression assertions |
| Customer registration/login/logout and owner-only listing view | `customer-auth-check.mjs`, Firestore rule checks | Static only; live account flow not tested |
| Listing approval/review, private contact storage, media cleanup markers | Admin source + `smoke-check.mjs` | Static only; live admin workflow not tested |
| Verification evidence/audit history | `verification-audit-check.mjs` | Static regression assertions |
| Maps, WhatsApp and Indian phone normalization | `maps-whatsapp-check.mjs` | Local function/static tests |
| Notifications and price-drop targeting | `notifications-audit-check.mjs`; scheduled GitHub worker | Static checks + scheduled worker runs; real device push not proven |
| Admin reports, city/purpose/date filters, CSV/PDF markers | `smoke-check.mjs` | Static regression assertions |
| Gujarati/Hindi/English translations | i18n structure, coverage and DOM checks | Automated tests |
| Firestore security rules and deploy preflight | `final-firestore-rules-check.mjs`, `firebase-deploy-preflight.mjs` | Static only; last live rules deploy was 16 Dec |
| Windows installer packaging | Windows workflow | GitHub Actions build passed; physical PC install not tested |

### Important build correction

The Android build log from run `52310891540` explicitly executed the **TEST debug-key fallback** because the GitHub Actions release-signing secrets were absent. Therefore the APK/AAB from that run are test-only and are not a permanent, upgrade-compatible Play Store release. Earlier wording that called those files Release-certificate-signed was incorrect.

The Android workflow has now been changed to:
- produce a clearly named test-only APK/AAB when release signing secrets are absent;
- publish a release APK/AAB only when the configured release keystore, password and alias are present;
- run an API 35 Android emulator install/launch smoke test;
- never upload a debug-key artifact under a misleading release name.

Required repository Actions secrets (set by the repository owner in GitHub Settings; never paste secret values into chat): `MARU_KEYSTORE_BASE64`, `MARU_KEYSTORE_PASSWORD`, `MARU_KEY_ALIAS`.

### Remaining work — do not mark complete until all are checked

1. **Android signing:** owner configures the three release signing secrets. Re-run the Android workflow and verify the APK certificate fingerprint matches the owner's permanent keystore; verify AAB signature too.
2. **Android emulator:** latest workflow must finish; confirm install, launch and process check succeed on API 35.
3. **Physical Android phone:** install the test/release build as appropriate; test sign-in, listing feed, two-photo cards, 14+ photo gallery, left/right photo swipe, vertical page scroll, Shorts playback, upload, contact and app resume.
4. **Windows PC:** install the generated NSIS EXE, launch it, check login, property browsing, photo/video playback, add/edit/delete flows and uninstall/reinstall.
5. **Live Firebase end-to-end:** with authorized test accounts, verify customer registration/login, owner listing submission, pending → admin approve/reject, private contact visibility, favourites, saved search, comparison, owner status and permanent deletion.
6. **Live Cloudinary end-to-end:** confirm the configured image/video unsigned presets exist and have the intended size/type restrictions; upload real test photo/video; verify gallery/Shorts rendering; delete a listing and confirm its media is removed or any cleanup failure is reported.
7. **Cloud Functions:** latest Hosting deploy skipped Functions. Verify deployed callable/trigger functions (especially account deletion and media cleanup) exist and work. Deploy only after confirming Firebase plan, secrets and the required owner approval.
8. **Firebase Auth/notifications:** verify enabled sign-in providers and authorized domains; test FCM/VAPID and actual notification delivery on Android. Scheduled free-worker runs alone do not prove device push delivery.
9. **Visual acceptance:** compare the live mobile/desktop screens with the owner's Housing.com reference screenshots while retaining MARU GHAR logo, green/gold palette and existing UI. Confirm images/video are not cropped in the main viewer; thumbnail crops are expected.
10. **Release/deployment:** after owner approval only, merge PR #103, deploy Hosting/rules/indexes as required, re-check live site, and create a fresh source backup with checksum. No production merge/deploy has been done for PR #103.

### Current CI state at this snapshot

PR head at audit time: `884f5381b450166cc5321ebb6565a8fb03f1e711`. Quality, validation, Windows and Android workflows were running; their final conclusions must be checked before calling the head green.

## 18. Recovered requirements and follow-up work — 28 December 2026

The user's earlier conversations were searched again. These are binding requirements in addition to section 17:

### Preserve and launch requirements
- Keep MARU GHAR's current logo/symbol, green/gold palette, layout and existing behavior. Do not redesign the established app while adding improvements.
- Customer-first launch: website + Android app for customers to browse, search, view full property media, submit property listings, and contact owners. Play Store release can come later.
- Keep Android and Windows/PC support; the admin dashboard must not be exposed to ordinary users on their phones.
- The public app's admin entry remains discreet; a signed-in account must match the fixed authorized admin UID. Firestore rules must independently enforce the same authorization.

### Property browsing / media
- Two photos visible side-by-side on each listing card, with all additional photos reachable from the gallery.
- Full-resolution/whole-frame property photos and videos (no unintended crop in the main viewer); photo count and full gallery controls.
- Swipe media left/right and scroll the property feed up/down; support touch on phones and drag/mouse on PC.
- Separate horizontal Shorts/video discovery section using only videos from approved live property listings; playback controls and navigation to the originating listing.
- Keep property feed fast when there are many listings; pagination and responsive card rendering.

### Listing form / listing operations
- Keep genuinely required details required (owner name, phone, location, city, property type, purpose and consent); optional details must not block submission.
- Reduce form fatigue: group into short guided steps, remove only redundant/unnecessary fields while retaining useful optional property details and photo/video uploads.
- User specifically reported the old add form was long and moved down too much; test the form on a narrow phone viewport.
- Property creation should appear promptly after successful admin approval; no unexplained multi-minute stale results.
- Admin must be able to permanently delete a listing; deletion must also clean associated private contact and Cloudinary photo/video assets. Cleanup errors must be visible/retriable, not silently swallowed.
- Previously reported demo listing remained after attempting deletion from admin. Identify whether it is a hard-coded demo showcase or a Firestore listing, and provide a separate, safe way to hide/remove demo-only content without deleting live user listings.
- Owner's submitted property should remain private/pending until admin review; approved property becomes public.
- Maintain owner contact privacy; public listing documents must not expose owner phone.

### Admin and security
- Admin page/dashboard must not be accessible to ordinary customer accounts or simply by opening its URL on any phone. Keep the admin login path discreet, verify fixed authorized UID in client and Firestore rules, and test with a normal customer account on a second device/browser.
- Verify all admin CRUD/review/report tools are functional against live Firebase, not merely visible in the source.
- Verify the admin panel and public app on phones and PC without altering the existing brand design.

### New code change in this audit
- Found a five-minute cached-first-page path that returned early without fetching fresh Firestore listings. This could explain why a newly approved listing took too long to appear.
- Updated `assets/maru-ghar-backend.js` to render the cached preview immediately, then fetch Firestore and replace the preview with fresh server data (clearing old cards/Shorts first to avoid duplicates).
- Added `listing-cache-refresh-check.mjs` to the full `npm test` suite. The new check verifies cached display does not short-circuit the network refresh and fresh data replaces the cached preview.
- This change is on the isolated PR branch only; CI is running. It has not been deployed to the live website/app yet.

### Remaining work (expanded; do not close until evidence exists)

A. Source/UI completion
1. Review every earlier requested feature against source and the supplied Housing.com references; verify full media, 2-photo cards, horizontal/vertical gestures, Shorts, filters and responsive behavior on both form factors.
2. Finish phone-friendly short steps for property submission; preserve optional data and media uploads while reducing unnecessary scrolling.
3. Reproduce the reported demo deletion case and identify the exact demo source; do not delete live user listings as a workaround.
4. Ensure listing submit/approval invalidates stale cache or refreshes promptly; verify the new cache regression test and real Firestore path.
5. Ensure admin delete confirms permanent removal, removes private contact and requests Cloudinary cleanup; surface cleanup failure and provide retry/reconciliation.
6. Verify admin route privacy using an ordinary account and direct URL, on another phone/browser.

B. Live service validation (requires owner-controlled Firebase/Cloudinary environment and test accounts)
7. Customer signup/login/logout and password recovery.
8. Create listing with required fields only; verify optional fields can be blank; upload multiple photos and video; confirm pending state.
9. Admin approve/reject/edit/verify, reports, city filters and permanent delete; confirm public state updates promptly.
10. Cloudinary upload limits/presets for image/video; full-size display; deletion and cleanup function success.
11. Firestore rules, indexes, owner contact privacy, user/owner access and admin-only authorization.
12. Cloud Functions deployment/operation, including deleteListingMedia and account deletion; last known Hosting deploy skipped Functions.
13. FCM/VAPID actual push delivery on Android; scheduled worker alone is insufficient evidence.

C. Device, release and launch
14. Permanent Android signing secrets must be configured by repository owner; build and fingerprint-check signed APK/AAB against the known permanent keystore. Do not present TEST-key artifacts as release builds.
15. Complete API 35 emulator install/launch smoke test.
16. Physical Android phone: browse/search, card swipe, full photo/video, Shorts, listing form, upload, login/contact, admin denial, offline/resume.
17. Windows EXE: install, launch, sign-in, browse/search, media, listing submission, admin access restriction, uninstall/reinstall.
18. Visual acceptance against supplied Housing.com screenshots, while preserving MARU GHAR design.
19. Owner approval before merging PR #103; then deploy Hosting/rules/indexes/functions as separately approved, test production, and create verified source backup/checksum.

No requirement in this section is considered complete merely because a source marker or static test exists. Record evidence level (static, automated browser, emulator, physical device, live service) separately.

## 19. Follow-up audit — 28 December 2026

- Latest isolated branch head: `0b54073fd2526f5083e9e6c8477f608b77ce8473`.
- Latest PR #103 remains Draft, open and not merged. Production Hosting/data are not changed by this PR.
- On the preceding head `4cc534d438afe238df961f09fbea0529f4547ccf`, Quality Checks, Validate Changes and Windows EXE build passed. Android APK/AAB compilation and signing step passed, but API 35 emulator install/launch was still running at the time of the check.
- A Windows installer artifact was generated (about 114 MB); it has not been installed on a physical Windows PC.
- The latest form wizard was reduced from 23 single-field steps to five grouped sections: contact, location/type, price/features, description/offers, consent/media. No form fields or validation requirements were removed or changed. New CI runs are queued/running for this update.
- **Demo deletion issue remains open:** the showcase uses built-in hard-coded sample cards and reads `settings/demoShowcase.hiddenIds`, but the admin UI currently has no management control for those IDs. Deleting a Firestore listing cannot delete a built-in sample card. Add a clear admin-only hide/restore control for demo samples and verify public refresh; do not delete real listings.
- **Important visual issue to verify:** demo showcase CSS and full-page detail styles contain different `object-fit` declarations; the main media viewer must remain `contain` while small card thumbnails may use crop. Validate on phone/desktop.
- Remaining live and device checks remain as listed in sections 17–18. Do not claim complete from static source markers alone.

## 20. Form wizard regression correction — 28 December 2026

- Grouped the listing wizard into five meaningful sections without deleting optional fields or changing required-field rules.
- First CI attempt correctly caught an outdated `i18n-check.mjs` assertion that expected each field to be a separate wizard step. Updated the regression assertion to validate the five new groups instead.
- New head: `035980b7a24757d86fc05aa6babf93a74bfd0819`. Quality, validation, Windows and Android workflows have been queued for this exact head. Do not treat the form change as verified until these runs finish successfully.

## 21. Demo listing controls + latest cache refresh — 28 December 2026

- Added a dedicated Admin Panel section, visible only after the existing hard-coded ADMIN_UID authentication check, to hide or restore each of the 10 built-in demo samples.
- Visibility is stored in `settings/demoShowcase.hiddenIds`. Existing Firestore rules already permit writes to `settings/*` only for the configured admin UID; public visitors can read the setting. No customer property records are changed or deleted.
- Added smoke regression assertions for the Admin controls and for the public demo renderer consuming the shared hidden-ID setting.
- Synced `www/admin.html` with `admin.html` so the packaged web build includes the control.
- The latest backend change also removes the cached-listing early return: it paints cached cards immediately and then fetches fresh Firestore results, preventing stale cache from blocking newly approved listings. Added `listing-cache-refresh-check.mjs` to the npm test suite.
- Latest source head at this audit: `9eda3ae143f022e892b3e42375dd61320314add7`. Android push build is queued; run full PR checks and confirm smoke tests before treating these changes as verified.
- Demo hide/restore changes only public display state; it does not erase hard-coded sample data or affect actual customer listings. This is intentional and reversible.


## 22. Gandhinagar-only demo scope correction — 28 December 2026

- The latest scope audit found built-in demo showcase records for Ahmedabad and Kalol, despite the current launch being Gandhinagar-only.
- The public demo renderer now filters its sample list to Gandhinagar before rendering; out-of-scope samples are not shown to customers.
- Added `demo-gandhinagar-scope-check.mjs` to the full `npm test` suite to guard this boundary.
- This only affects built-in demo cards. It does not delete, rewrite, or migrate customer listings in Firestore.
- New source head: `31510325781f6f6dff76f68e6f690b665d9beb1c`. Re-run and verify all PR CI workflows for this exact head before merge.


## 23. Enforce Gandhinagar-only live app scope — 28 December 2026

- The audit went beyond demo cards and found that the live city selector and Firestore query could still expose cities supplied by the admin-managed city catalog.
- The launch city is now a single constant, Gandhinagar. The public city selector and property-submission city field are restricted to it; city catalog entries outside Gandhinagar are ignored by the public selector.
- Every live approved-listing query now includes a Gandhinagar city constraint. A city-change request cannot switch the app to another city.
- Added assertions for the demo renderer, city catalog, selector guard, Firestore query and new listing submission to `demo-gandhinagar-scope-check.mjs`, included in `npm test`.
- Existing Firestore records are not deleted or rewritten. Non-Gandhinagar records are simply outside the current launch view; future geographic expansion can be done deliberately later.
- New source head: `76d84d2ca0f01ddc9f6b1ea3ca8aaae9650d6d7d`. Full CI must pass on the latest PR head before merge.


- Admin-side scope was also tightened: the city management panel now exposes only Gandhinagar and its areas; the add-city control is removed; city-change edits reject non-Gandhinagar values. Both `admin.html` and `www/admin.html` were updated. Existing out-of-scope city documents and historical listings remain untouched.
- Extended `demo-gandhinagar-scope-check.mjs` to check both Admin copies and prevent scope drift.


## 24. Admin launch-scope polish and CI correction — 28 December 2026

- Admin city management now exposes only Gandhinagar and its areas. The add-city control and city-delete control are removed from this launch panel; editing an existing listing to another city is rejected. Historical city documents and listings are preserved.
- Added Hindi and English translations for the new Gandhinagar-only Admin heading and explanation.
- Updated the Windows workflow path filters so changes to website assets, HTML, scripts and Firebase configuration also trigger its project checks and installer build.
- The first Windows check on head `077bb4591e4fe9040641e2de7d3c01db39d72a91` caught four untranslated text cases caused by the new Admin explanation. Added translations and broadened the Windows workflow triggers; this was a genuine test failure and is not being hidden.
- Latest source/workflow head: `a26907fe0d2508c19544b2b9d5dc3778bdc41c68`. Windows validation/build is running again; Android build is queued. Do not mark this head green until both latest runs finish successfully.
- No production deployment, Firestore data migration, or merge to `main` has been performed.

## 19. AI assistant implementation — 30 December 2026

- Added the customer-facing AI Help panel with quick actions for property search,
  recommendations and asking-price comparisons.
- Added the Firebase callable function `maruGharAiAssistant`, using the
  server-side `GEMINI_API_KEY` secret. The browser never receives the provider
  key. Only approved Gandhinagar listing fields are sent; owner contacts,
  customer records and admin data are excluded.
- Added server-side request cooldown and a 30-question daily limit per Firebase
  user. Firestore rules deny client access to the `aiUsage` quota collection.
- Added `ai-assistant-check.mjs` to the full npm test suite and added the AI
  function to the Firebase deployment preflight.
- Added `AI-SETUP-GUJARATI.md` with secure one-time secret configuration and
  function deployment instructions.
- **Not yet live:** the Firebase secret must be configured and the callable
  function deployed, then real Gujarati/Hindi/English requests must be tested
  against the live Firebase project. Do not call the AI feature production-ready
  until that is completed.

## 20. Android emulator smoke-test correction — 30 December 2026

- Investigated the earlier emulator failures from the actual GitHub Actions log. The
  emulator booted, but the `monkey` launcher hit repeated Android `meminfo` service
  timeouts on the software-rendered Linux runner; the process check then failed.
- Replaced the `monkey` launch with a direct `am start -W` of the Capacitor
  `MainActivity`, added bounded install/launch timeouts, process retries and
  logcat diagnostics on failure. Restored animation disabling, which was used by
  an earlier successful emulator run.
- This is a CI smoke-test reliability correction, not proof that the app itself
  is crash-free. The new workflow must complete successfully before the Android
  emulator check is considered passed.



## 25. Single source of truth — verified 31 December 2026

This section supersedes earlier statements about the 31 December CI runs where they conflict. It records the exact branch head and evidence, not estimates.

- Source branch: `work/maru-gallery-two-photo-shorts-2026-12-28`
- Exact tested commit: `de3d1ff360dcee254206ffe564c581a708746e68`
- PR #103: open, Draft, unmerged. No production Hosting deployment or live Firestore changes were made by this branch.
- Android workflow run `52964346320`: **success**. The job completed project tests, Firebase Firestore rules compilation, release APK/AAB packaging and signing step, artifact upload, and Android emulator install + direct MainActivity launch. The log explicitly reports: `PASS: Maru Ghar process is running in the Android emulator.`
- A second Android workflow on the same commit (`52964354277`) failed; it is a separate duplicate run. The successful run above is the authoritative emulator evidence for this commit.
- Windows workflow run `52964354215`: **success**. npm/project checks, web package, installer build, Windows installer install and app launch smoke test all passed on the hosted Windows runner.
- Quality Checks run `52964354163`: **success**. Validation run `52964354155`: **success**.
- Artifacts downloaded and integrity-checked from these exact successful runs:
  - Android artifact `18328284985`: APK and AAB ZIP integrity passed; SHA-256 values match `checksum-release.txt`.
  - Windows artifact `18330231320`: Windows PE/NSIS installer, approximately 109 MiB.
  - Web artifact `18329417048`: website ZIP integrity passed, approximately 5 MiB.
- Important signing qualification: the GitHub Actions log reports that the permanent release-keystore secrets are missing and takes the TEST-only signing fallback. Therefore the current APK/AAB are **TEST-SIGNED ONLY**, not the permanent-key Play Store/upgrade-compatible release. Do not distribute these as final production releases. The known permanent keystore must be added to repository Actions secrets `MARU_KEYSTORE_BASE64`, `MARU_KEYSTORE_PASSWORD`, and `MARU_KEY_ALIAS`, then rebuild and compare the signing certificate fingerprint with the owner's permanent key.
- AI source implementation and static regression check exist: authenticated callable `maruGharAiAssistant`, server-side `GEMINI_API_KEY`, approved Gandhinagar public listing context, private contact exclusion, quota and AI UI bridge. **AI is not live**: the Gemini secret must be configured in Firebase and the callable deployed; then test Gujarati/Hindi/English prompts against real approved listings.
- Firebase Hosting deployment workflow is configured for `main`/manual dispatch and uses repository service-account secrets. The current PR branch has not been merged or deployed. Cloud Functions deployment is additionally gated by repository variable `DEPLOY_CLOUD_FUNCTIONS=true` and required provider secrets.
- Customer auth, listing cache refresh, two-photo gallery, Shorts, Gandhinagar-only scope, language and UI behavior have automated/static regression coverage in the successful project checks. This is not the same as a full live Firebase account/listing/media workflow on a physical phone.
- Remaining owner-controlled launch gates:
  1. Add the three permanent Android signing secrets listed above; rebuild APK/AAB and verify the permanent certificate.
  2. Configure Firebase secret `GEMINI_API_KEY`, enable the approved Cloud Functions deployment path, deploy `maruGharAiAssistant`, and test live AI.
  3. Confirm the GitHub Firebase service-account secret and deployment permission; owner approval is required before PR #103 is marked ready/merged and production Hosting/rules/indexes/functions are deployed.
  4. Run physical Android phone and real customer/admin account checks for signup/login, listing submission, image/video uploads, admin-only access, approval/deletion, Cloudinary cleanup and FCM push delivery.
- Do not mark the whole project “launch complete” until these gates have evidence. Future chats must use this section as the single status reference and must not repeat old statuses without checking a newer commit/run.
