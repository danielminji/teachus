# Giliran Kita

Use Node 24 and npm from C:\xampp\htdocs\teachus. Run npm start, then visit http://127.0.0.1:4317 . No Apache or database installation needed. Serve only through Node. Do not expose this folder via Apache. Static assets are already bundled.

## First use

Use Daftar percuma to create a teacher. Try Gerai Kuih, select plates, Semak, then continue to the next round. Use Harga to simulate purchase. No money moves. Save a lesson online on a personal device before disconnecting. Use Bahan saya > Luar talian within seven days or before licence expiry. Offline copies are local browser data, not encrypted DRM. Logout clears them. Revocation needs reconnection. Reconnect before editing lists. Do not enter pupil details.

In PowerShell run .\owner.ps1 with a dedicated email to create the owner before signing in. Repeating it resets that account and promotes it to owner. Sign out of the teacher account first. Admin > Bahan contains lesson revisions. Promote separate registered reviewers under Pengguna. Check sources and age placement before approving. Demo deliberately shows drafts and exposes local teacher reset codes. Never run it publicly.

## Operations

Node SQLite migrations and missing seed IDs run at startup. Default files under %LOCALAPPDATA%\GiliranKita or GK_HOME. Use node server.mjs backup. Stop Node and restore a verified backup to an empty separate GK_HOME using sandbox.sqlite or live.sqlite as appropriate, then verify before switching. Keep secrets and backups outside htdocs.

For production staging set GK_DEMO=0 in both the CLI and server environment. This creates an independent library with only published lessons visible to buyers. Set GK_ORIGIN to the HTTPS origin behind a trusted reverse proxy preserving Host and overwriting X-Real-IP. Set BILLPLZ_KEY and BILLPLZ_COLLECTION only after testing the merchant workflow. Manual refunds in admin revoke access and update the ledger, external funds must be returned separately. For verified account recovery use node server.mjs reset email with GK_PASSWORD set temporarily. No automated mail delivery. Before launch complete privacy, refund, content, security, seat identity and gateway review. Never expose the demo database.

## Checks

npm ci installs development dependencies. Run npm run check to regenerate COVERAGE.md and catalogue.csv. Run npm test and npm run e2e with Chrome installed and port 4689 free. The browser test creates disposable local accounts in a new temporary directory.

All 270 lesson packs are drafts. Streams indicate intended audiences, not full translated editions. The 18 Iban, Semai and Kadazandusun activities require fluent teacher modelling. Official standards, translations, health, faith and historical content require human verification. No full special education or state curriculum coverage. Lesson durations are estimates. The English switch covers main navigation and selected interface labels. Progress in a running game is not restored on reload.
