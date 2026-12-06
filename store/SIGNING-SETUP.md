# Signing Key Setup — એક જ વાર કરવાનું (5 મિનિટ)

Play Store પર AAB અપલોડ કરવા માટે એક **signing key** જોઈએ. તે એક વાર બનાવીને GitHub માં 3 secrets તરીકે મૂકવાની હોય છે. પછી બધું આપોઆપ થશે.

> ⚠️ **આ key ને ક્યારેય repo માં કમિટ કરવી નહીં.** તમારો repo જાહેર (public) છે, એટલે key જાહેર થાય તો કોઈ બીજું તમારા નામે નકલી APK sign કરી શકે. એટલે જ આ પગલું તમારે એક વાર જાતે કરવું પડે — હું તેને સ્વચાલિત નથી કરી શકતો.

---

## પગલું 1 — key બનાવો

### રીત A (સૌથી સહેલી): આ repo માં આપેલી command વાપરો

કમ્પ્યુટર પર repo ખોલો અને ચલાવો:

```
npm run make-keystore
```

તે `maru-ghar-upload.jks` ફાઇલ બનાવશે અને સ્ક્રીન પર 3 વેલ્યુ છાપશે:
- `MARU_KEYSTORE_BASE64`
- `MARU_KEYSTORE_PASSWORD`
- `MARU_KEY_ALIAS`

(આ command ને Java જોઈએ. ન હોય તો Android Studio ઇન્સ્ટોલ કરો — તેની સાથે Java આવે છે — અથવા રીત B વાપરો.)

### રીત B: Android Studio

1. Android Studio ખોલો → **Build** → **Generate Signed Bundle / APK**
2. **Android App Bundle** પસંદ કરો → Next
3. **Create new…** પર ક્લિક કરો
4. Key store path: `maru-ghar-upload.jks` (કોઈ પણ ફોલ્ડરમાં)
5. Password, Key alias (દા.ત. `marughar`), Key password ભરો — **લખી રાખો**
6. Validity: 25 વર્ષ, First and Last Name: Maru Ghar
7. OK → Next → Finish

### રીત C: keytool command (Java હોય તો)

Windows CMD:
```
keytool -genkeypair -v -keystore maru-ghar-upload.jks -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias marughar
```

Mac/Linux:
```
keytool -genkeypair -v -keystore maru-ghar-upload.jks -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias marughar
```

---

## પગલું 2 — key ને base64 માં બદલો

**Windows PowerShell:**
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("maru-ghar-upload.jks")) | Set-Clipboard
```
(હવે clipboard માં base64 છે — સીધું પેસ્ટ કરી શકો)

**Mac/Linux:**
```bash
base64 -w0 maru-ghar-upload.jks > keystore-base64.txt
```

**અથવા:** `npm run make-keystore` ચલાવો તો તે આપોઆપ બતાવી દેશે.

---

## પગલું 3 — GitHub માં 3 secrets ઉમેરો

1. ખોલો: https://github.com/patelhiral1217-ops/Maru-Ghar/settings/secrets/actions
2. **New repository secret** પર ક્લિક કરો, ત્રણ વાર:

| Name (બરાબર આ જ નામ) | Value |
|---|---|
| `MARU_KEYSTORE_BASE64` | પગલું 2 માંથી મળેલી લાંબી base64 લાઇન |
| `MARU_KEYSTORE_PASSWORD` | તમે નક્કી કરેલો store password |
| `MARU_KEY_ALIAS` | તમે નક્કી કરેલો alias (દા.ત. `marughar`) |

> નામમાં એક પણ અક્ષર બદલાય તો કામ નહીં કરે — ઉપરના નામ કોપી-પેસ્ટ કરો.

---

## પગલું 4 — build ચલાવો

1. https://github.com/patelhiral1217-ops/Maru-Ghar/actions
2. **Build Maru Ghar Android APK** પસંદ કરો → **Run workflow** → Branch: `appjet` → **Run workflow**
3. ~10–15 મિનિટ પછી **Releases** માં મળશે:
   - `Maru-Ghar.apk` — ફોનમાં ઇન્સ્ટોલ કરવા
   - `Maru-Ghar-PlayStore.aab` — Play Console પર અપલોડ કરવા

---

## જરૂરી ચેતવણી

- `maru-ghar-upload.jks` ફાઇલ અને password **કાયમ સાચવો** (Google Drive/pen drive). ખોવાય તો નવી app version અપલોડ કરવા Play Console માં "upload key reset" કરવું પડે.
- secrets વગર build ચલાવશો તો `Maru-Ghar-TEST.apk` બનશે — ફોનમાં ઇન્સ્ટોલ કરીને એપ ચલાવી શકાય, પણ Play પર અપલોડ ન થાય.
- પહેલી વાર Play પર અપલોડ કર્યા પછી Google પોતાની "App Signing" key વાપરે છે — એ તમારા માટે આપોઆપ થાય છે.
