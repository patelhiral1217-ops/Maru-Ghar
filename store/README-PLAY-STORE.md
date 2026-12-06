# Play Store પર અપલોડ કરવાની સંપૂર્ણ ગાઇડ — Maru Ghar

આ ફાઇલ ક્રમમાં વાંચો. જે જોઈએ તે બધું repo માં તૈયાર છે.

---

## ભાગ 1 — APK બનાવો (ફોનમાં ઇન્સ્ટોલ કરવા)

1. ખોલો: https://github.com/patelhiral1217-ops/Maru-Ghar/actions
2. ડાબી બાજુ **"Build Maru Ghar Android APK"** પર ક્લિક કરો
3. જમણી બાજુ **Run workflow** → Branch: **appjet** → ફરી **Run workflow**
4. ~10–15 મિનિટ રાહ જુઓ (લીલી ✅ આવે)
5. ખોલો: https://github.com/patelhiral1217-ops/Maru-Ghar/releases/tag/apk-latest
6. **Maru-Ghar-TEST.apk** ડાઉનલોડ કરો → ફોનમાં ઇન્સ્ટોલ કરો
   (Android પૂછશે "unknown apps" — Settings માંથી allow કરવું)

> આ TEST build છે. એપ પૂરી ચાલશે, પણ Play Store પર અપલોડ કરવા ભાગ 2 જરૂરી છે.

---

## ભાગ 2 — Play Store માટે signing key (એક જ વાર, 5 મિનિટ)

👉 **`store/SIGNING-SETUP.md` વાંચો.** સારાંશ:

1. કમ્પ્યુટર પર `npm run make-keystore` ચલાવો (અથવા Android Studio વાપરો)
2. તે 3 વેલ્યુ બતાવશે → GitHub → Settings → Secrets → Actions માં ઉમેરો:
   - `MARU_KEYSTORE_BASE64`
   - `MARU_KEYSTORE_PASSWORD`
   - `MARU_KEY_ALIAS`
3. ફરી workflow ચલાવો → હવે `Maru-Ghar.apk` + **`Maru-Ghar-PlayStore.aab`** બનશે

---

## ભાગ 3 — Play Console ખાતું

1. ખોલો: https://play.google.com/console
2. **$25** એક વખતની ફી ભરો (નવું developer account)
3. Identity verification પૂરું કરો (Aadhaar/PAN + બેન્ક વિગત — Google માંગે છે)
   - આમાં 1–3 દિવસ લાગી શકે, એટલે પહેલાં શરૂ કરી દેવું સારું

---

## ભાગ 4 — એપ બનાવો (Create app)

| ફીલ્ડ | શું ભરવું |
|---|---|
| App name | `Maru Ghar - મારું ઘર` |
| Default language | Gujarati (અથવા English) |
| App or game | App |
| Free or paid | Free |
| Declarations | બંને ચેક કરો |

---

## ભાગ 5 — App content (ડાબી બાજુનું મેનુ)

એક-એક કરીને ભરો. જવાબો તૈયાર છે:

1. **Privacy policy** → URL: `https://maru-ghar-gandhinagar-8dbe4.web.app/privacy.html`
   > ⚠️ આ પેજ લાઇવ કરવા એક વાર `firebase deploy --only hosting` ચલાવવું પડશે. ન ચલાવી શકો તો કહો, હું AppJet પરથી અલગ લિંક બનાવી આપીશ.
2. **App access** → "All functionality is available without special access"
3. **Ads** → **No** (એપમાં કોઈ ad SDK નથી)
4. **Content rating** → પ્રશ્નાવલી ભરો; જવાબો: `store/PLAY-STORE-LISTING.md` વિભાગ 6
5. **Target audience** → 18+, "Designed for children" → No
6. **News app** → No
7. **Data safety** → જવાબો તૈયાર છે: **`store/DATA-SAFETY.md`** (એક-એક કરીને કોપી કરો)
8. **Government app** → No
9. **Financial features** → None
10. **Health** → No

---

## ભાગ 6 — Store listing

| ફીલ્ડ | ફાઇલ / ટેક્સ્ટ |
|---|---|
| App name | `Maru Ghar - મારું ઘર` |
| Short description | `store/PLAY-STORE-LISTING.md` વિભાગ 2 |
| Full description | `store/PLAY-STORE-LISTING.md` વિભાગ 3 |
| App icon (512×512) | `store/icon-512.png` ✅ |
| Feature graphic (1024×500) | `store/feature-graphic-1024x500.png` ✅ |
| Phone screenshots | `store/screenshots/` ની 3 ફાઇલો ✅ |
| Category | House & Home |
| Contact email | તમારો ઈમેલ |
| Website | તમારી Firebase Hosting લિંક |

---

## ભાગ 7 — Release બનાવો અને AAB અપલોડ કરો

1. ડાબી બાજુ **Testing → Internal testing** (પહેલી વાર માટે સહેલું) અથવા **Production**
2. **Create new release**
3. **App signing** → Google Play App Signing પર **Continue** (ડિફૉલ્ટ રાખો)
4. **Upload** → `Maru-Ghar-PlayStore.aab` પસંદ કરો
5. Release notes લખો: `પ્રથમ રિલીઝ — ગાંધીનગર પ્રોપર્ટી સર્ચ એપ`
6. **Save** → **Review release** → **Start rollout**

> Production માટે Google નવી એપની સમીક્ષા કરે છે (1–7 દિવસ). Internal testing માં તરત ટેસ્ટ કરી શકાય.

---

## ભાગ 8 — પછીની version (યાદ રાખવા જેવું)

- દર વખતે workflow ચલાવો → નવો `Maru-Ghar-PlayStore.aab` બનશે
- `versionCode` આપોઆપ વધે છે (workflow run number થી) — એટલે Play નવી version સ્વીકારશે
- એ જ signing secrets રાખો, નહીં તો Play અપલોડ નકારશે

---

## તૈયાર છે / બાકી છે

| વસ્તુ | સ્થિતિ |
|---|---|
| એપ કોડ, તમામ સુવિધાઓ, ટેસ્ટ (18/18) | ✅ તૈયાર |
| APK build workflow (એક ક્લિક) | ✅ તૈયાર |
| Play AAB build (secrets પછી) | ✅ તૈયાર |
| Icon 512, Feature graphic, 3 સ્ક્રીનશોટ | ✅ તૈયાર |
| Listing ટેક્સ્ટ, Data safety જવાબો, Content rating | ✅ તૈયાર |
| Signing key (3 secrets) | ⏳ તમારે એક વાર બનાવવી (`store/SIGNING-SETUP.md`) |
| Play Console account ($25) | ⏳ તમારે ખોલવું |
| Privacy policy URL લાઇવ કરવી | ⏳ એક વાર `firebase deploy --only hosting` |
