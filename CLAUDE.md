# SpendPattern – notes for Claude Code

SpendPattern is a private expense tracker: the user imports bank/card statements (CSV, Excel, PDF, OFX, QIF, MT940, CAMT) and the app categorises transactions and shows charts, budgets, fixed costs and net worth. All data stays on the device (no accounts, no server).

Owner: Georgios Panagiotidis (support email infospendpattern@gmail.com). Package / bundle ID: `app.spendpattern.finance`. Apple app ID 6835851606.

## Repository layout
- `index.html` – the whole app (one file, ~630 KB: HTML, CSS, JS, translations for EN, DE, FR, IT, ES, PT, EL). This file is also the free web version on GitHub Pages: https://panayotidisgeorge-rgb.github.io/My-finance/
- `sw.js`, `manifest.webmanifest`, icons – PWA wrapper. When `index.html` changes, set the cache version string in `sw.js` to the first 10 hex characters of `md5sum index.html` so installed web apps update.
- `privacy.html` – privacy policy (linked from the app and the stores).
- `android-app/` – Capacitor 8 Android shell (`build_web.sh` copies `index.html`; R8 keep rules in `proguard-extra.pro`).
- `ios-app/` – Capacitor 8 iOS shell (`build_web.sh` copies `index.html` into `www/`; `www/` is regenerated in CI).
- `.github/workflows/android.yml` – runs on pushes that touch the app: builds a signed AAB (versionCode = run number, versionName 1.0.<run>) and attaches it to the GitHub release "latest-release". It does NOT upload to Google Play.
- `.github/workflows/ios.yml` – manual ("Run workflow", tick "Upload to App Store Connect"): builds and uploads to TestFlight; build number = run number.
- `qa/` – Playwright browser tests (demo data only). Setup once: `npm i -D playwright && npx playwright install chromium`; run `bash qa/run_all.sh`.

## How the app decides web vs store
- `Capacitor.isNativePlatform()` is true only in the store apps. Purchases, the Premium paywall, app lock and the rating dialog exist only there. The web version has no paywall (free), which is intended for the owner and people he chooses; never point to it from inside the store apps or their listings.
- Premium design: demo data free; first own import starts a 4-day in-app trial (no card); after it the paywall opens on import. Paywall shows plan name, length, price, how to cancel, and links Restore purchases · Privacy policy · Terms of Use (Apple standard EULA on iOS, Google Play terms on Android). Apple rejected build 12 for missing the Terms link (Guideline 3.1.2); keep it.

## Owner rules (must follow)
- Never push to `main`, release to a store, send emails or remove anything from store review without the owner's explicit OK in the conversation.
- Pushing to `main` publishes the web version immediately and starts an Android build. Uploading an AAB to Google Play or starting the iOS workflow are separate steps that also need his OK.
- The owner signs in, accepts terms and enters passwords, keys and payment details himself.
- Show him anything live (store texts, screenshots) before replacing it.
- No personal data in this repository (it is public). The owner has a personal copy of the app with his real bank data (`finance_app_v3.html`); it must never be committed or published. Tests and screenshots use demo data only.
- One change = one commit with a clear message. Run `bash qa/run_all.sh` before every push and add a test for every bug fixed.
- No Android/iOS shell changes (insets/edge-to-edge, MainActivity, Capacitor config, R8/shrinking) without a real-device or emulator test first (edge-to-edge once broke the top bar on a real phone).
- Keep Capacitor and plugin major versions pinned.

## Status (1 Jan 2027)
- Google Play: LIVE in production (1.0.49, 178 countries). Android 1.0.51 (Terms of Use link) built but NOT uploaded (owner decision).
- Apple: version 1.0 build 13 + subscription group + Yearly + Monthly resubmitted 16 Dec 2026, "Waiting for Review". Release type Manual (release only with the owner's OK). Follow up with Developer Support (case 103038097724) after the holidays only if the owner asks.
- Store work (listings, reviews, Apple/Google consoles, emails) is handled in the owner's Claude chat project; code work happens here.

## First task in Claude Code
The fixes below were made and tested on 26 Dec 2026 and are in this commit's `index.html`/`sw.js` if it arrived together with this file. If `main` does not contain them yet, they are described here:
1. Categorising one by one ("To review" sheet → "More…" → pick a category) returns to the review list instead of Home; closing the picker also returns; the choice applies to all payments from that source (scope "all"). (`PKRET`, `pkReturn()`.)
2. Category icon colours stay stable: a category keeps the colour it first got (stored in localStorage `fin_hue`) instead of changing with the spending rank. (`catCols()`.)
3. Generic CSV/Excel import ignores month total and balance rows (e.g. Greek banks): rows labelled total/balance in 7 languages incl. Greek (ΣΥΝΟΛΟ, Υπόλοιπο) and unlabelled rows whose amount equals the sum of the other transactions of that month (≥3 others). A one-time clean-up (`fin_totfix1`) removes such rows from data imported earlier. The import message reports "N total/balance row(s) ignored". (`isTotRow`, `dropTotRows`, `cleanTotImp`.)
Tests: `qa/fixes_1226_t.js`, `qa/cleanup_t.js`, `qa/imp_ui_t.js`.

## Reference
- Lessons from launching on Google Play and the App Store: playbook https://claude.ai/artifact/6mZS5aHYuEYfv5NSzgWw4k and the owner's "app-store-launch" skill.
