# Data Safety ફોર્મના જવાબ — Maru Ghar

Play Console → **App content** → **Data safety** માં આ જવાબો ભરો. (આ એપ ખરેખર જે માહિતી લે છે તેના આધારે તૈયાર કરેલા જવાબો છે.)

## 1. Data collection and security

**Does your app collect or share any of the required user data types?** → **Yes**

**Is all of the user data collected by your app encrypted in transit?** → **Yes**
(Firebase ફક્ત HTTPS ઉપર ચાલે છે)

**Do you provide a way for users to request that their data is deleted?** → **Yes**
- વપરાશકર્તા પોતાનું ખાતું/લિસ્ટિંગ ડિલીટ કરવાની વિનંતી ઈમેલ દ્વારા કરી શકે છે (તમારો સંપર્ક ઈમેલ ભરો)

## 2. Data types — શું collect થાય છે

| Data type | Collected | Shared | Required? | હેતુ (Purpose) |
|---|---|---|---|---|
| **Name** | Yes | No | Required (ખાતા માટે) | Account management |
| **Email address** | Yes | No | Required | Account management, લોગિન |
| **Phone number** | Yes | **Yes** (WhatsApp પર માલિક સાથે સંપર્ક થાય ત્યારે) | Optional | App functionality — ખરીદનાર/ભાડુઆત માલિકનો સંપર્ક કરે |
| **Photos** | Yes | No | Optional | App functionality — પ્રોપર્ટીના ફોટા લિસ્ટિંગમાં દેખાય |
| **Other user-generated content** (પ્રોપર્ટીની વિગત, સરનામું, ભાવ) | Yes | Yes (જાહેર લિસ્ટિંગમાં દેખાય) | Optional | App functionality |
| **App activity** (ફેવરિટ, સેવ કરેલી સર્ચ, જોયેલી પ્રોપર્ટી) | Yes | No | Optional | App functionality (તમારા ડિવાઇસમાં localStorage માં) |
| **Device or other IDs** (FCM push token) | Yes | No | Optional | Notifications — ભાવ ઘટે તો જાણ |

### જે collect થતું નથી (No પસંદ કરો)
- Precise location — **No**
- Approximate location — **No**
- Financial info / Payment info — **No** (એપમાં પેમેન્ટ નથી)
- Health & fitness — **No**
- Contacts — **No**
- Messages / SMS / Call logs — **No**
- Web browsing history — **No**
- Calendar — **No**
- Files and docs — **No**
- Music/audio, Video (વપરાશકર્તા પોતે પ્રોપર્ટી વિડિયો અપલોડ કરે તો "Photos and videos" ગણાય)

## 3. Data usage & handling (દરેક data type માટે)

- **Is this data collected, shared, or both?** — Collected (Phone number માટે: Shared પણ)
- **Is this data processed ephemerally?** — No
- **Is this data required or optional?** — ઉપર ટેબલ પ્રમાણે
- **Why is this user data collected?**
  - Account management (name, email)
  - App functionality (phone, photos, content, app activity, device IDs)
- **Data sharing with third parties:** ફક્ત WhatsApp (વપરાશકર્તા જાતે "WhatsApp પર સંપર્ક" દબાવે ત્યારે) — તે સમયે ફોન નંબર WhatsApp ને આપમેળે ખૂલે. કોઈ ad network કે data broker સાથે sharing નથી.
- **Is data used for advertising/marketing?** — No
- **Is data used for personalization?** — No

## 4. Security practices
- **Data encrypted in transit** — Yes (HTTPS)
- **You provide a way for users to request data deletion** — Yes
- **Committed to follow the Play Families policy** — લાગુ નથી (18+)
- **Independent security review** — No (લાગુ નથી)

## 5. નોંધ
- આ એપમાં કોઈ third-party analytics/ad SDK નથી (Firebase Auth, Firestore, Functions, FCM વપરાય છે).
- પ્રાઇવસી પોલિસી પેજ repo માં છે: `privacy.html` → લાઇવ URL: `https://maru-ghar-gandhinagar-8dbe4.web.app/privacy.html` (Firebase Hosting deploy પછી).
