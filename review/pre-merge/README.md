# Pre-merge review screenshots (appjet vs live/main)

Captured on the `appjet` branch build at commit `bfac221` using Chromium (headless).
Left side = new appjet build (local `www/`), right/baseline = the currently live site
https://maru-ghar-gandhinagar-8dbe4.web.app (old main build).

| File | What it shows |
|---|---|
| 01-home.jpg | New homepage, desktop 1280px |
| 02-city-picker.jpg | City picker opened — અમદાવાદ + ગાંધીનગર |
| 03-areas-1-to-30.jpg | Gandhinagar areas: સેક્ટર 1–30 (30/30) + 21 other areas |
| 04-city-area-applied.jpg | Label after selection: "ગાંધીનગર • સેક્ટર 7" |
| 05-emi.jpg | EMI calculator opens from homepage |
| 06-map.jpg | Map search panel opens from homepage |
| 07-price-filter.jpg | Budget / price filter panel opens |
| 08-settings.jpg | Settings overlay incl. Privacy Policy action |
| 09-privacy.jpg | privacy.html page |
| 10-cards-desktop.jpg | Property cards — max 2 per row (desktop) |
| 11-cards-mobile.jpg | Property cards — 2 per row (mobile default) |
| 12-city-picker-mobile.jpg | City picker on 390px mobile |
| 13-old-live-home.jpg | OLD live site (baseline) — no city picker |
| 14-mobile-1-column.jpg | User picks 1 card per row on mobile |
| 15-desktop-1-column.jpg | User picks 1 card per row on desktop |
| 16-areas-with-new-zones.jpg | Gandhinagar areas now 56: sectors 1-30 + રાંદેસણ, પેથાપુર, દહેગામ, વૈષ્ણોદેવી, ચિલોડા, નાના ચિલોડા, મોટા ચિલોડા |
| 17-admin-login-gate.jpg | admin.html asks for login before showing the dashboard |

These images are review-only and are not part of the deployed site (`firebase.json` publishes `www/`).
Delete this folder before or after merge if you do not want it in the repository.
