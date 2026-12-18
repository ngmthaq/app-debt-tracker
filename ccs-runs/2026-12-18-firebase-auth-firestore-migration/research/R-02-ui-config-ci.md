# R-02 — Research — UI, config, CI and docs touchpoints for the Apps Script removal

- From: researcher (`party-mode-researcher`, haiku)
- Research ID: R-02
- Saved to: ccs-runs/2026-12-18-firebase-auth-firestore-migration/research/R-02-ui-config-ci.md
- Date: 2026-12-18
- Status: complete

## Question

- 1. Every src/ place that refers to Apps Script, Sheets, scriptUrl, useLocalFallback, setup guide, configs screen, demo data, appsScriptSource (path:line, which UI).
- 2. App.tsx: how screens switch, header area, where sign-out and user email could fit.
- 3. Modal pattern (motion/AnimatePresence, backdrop) and StatusToast props.
- 4. vite.config.ts PWA config, define/env use, src/vite-env.d.ts.
- 5. .github/workflows steps, env and secret names.
- 6. README and docs sections about Apps Script / Sheets.
- 7. .env files in repo root (names only).
- 8. Is graphify-out/ committed.

## Findings

### 1. Legacy references in src/

- `src/App.tsx:22-23` imports StatusToast and SetupGuideModal; `src/App.tsx:610` renders `<SetupGuideModal>` (global modal, state `isSetupOpen` at `src/App.tsx:44`).
- `src/App.tsx:232` header subtitle "Google Sheets Powered" (dashboard header brand line).
- `src/App.tsx:240-250` `btn-sync-reload` header button, calls `loadAllData()`, title "Sync spreadsheet values".
- `src/App.tsx:251-259` `btn-settings-setup` header button "Configs" (opens SetupGuideModal, title "Storage configurations").
- `src/App.tsx:263-297` `connection-indicator-card`: "Demo Cash Ledger Mode" vs "Sheets Live Connected" branch on `settings.useLocalFallback || !settings.scriptUrl` (`:270`); shows truncated scriptUrl (`:290`); clicking opens the setup modal (`:266`).
- `src/App.tsx:619-620, 650-652` clear-history confirm dialog text: "from your local ledger" vs "from your Google Sheet".
- `src/components/SetupGuideModal.tsx` (whole file, 289 lines) — "Database Options" modal, `id="setup-modal"`:
  - `:3` imports `APPS_SCRIPT_CODE`; `:23-31` copy-code handler (`navigator.clipboard.writeText(APPS_SCRIPT_CODE)`, `:25`).
  - `:17-19` local state `scriptUrl`, `useLocal`; `:33-42` save handler calls `updateSettings(scriptUrl, useLocal)` (`:40`); `:35-36` alert "Please provide your Google Apps Script Web App URL".
  - `:63-65` title "Database Options", subtitle "Connect Google Sheets in seconds".
  - `:86-106` two tabs: `tab-config` and "Apps Script Code" tab (`:106`).
  - `:114-160` Demo Ledger Mode (Local Storage) `:132` vs Google Sheets Live Sync Mode `:152`, toggle.
  - `:163-174` "Google Apps Script Web App URL" input.
  - `:191` "Save Storage Configuration" button.
  - `:195-202` `btn-migrate-sheets` "Sync Offline Transactions to Sheets" (calls `syncLocalToSheets`, `:198`).
  - `:211-213` help text about Demo Mode and the "Apps Script Code" tab.
  - `:219-232` setup steps for Google Sheets / Extensions > Apps Script.
  - `:278` renders `{APPS_SCRIPT_CODE}` in a `<pre>` in the code tab (`:219` branch).
- `src/components/EditTransactionModal.tsx:117` delete/edit confirm text "sync with Sheets".
- `src/configs/api.ts` (262 lines) — whole file is the Apps Script REST client: `:19-23` comments and 60s timeout, `:73` "Re-deploy the Apps Script" message, `:144-259` methods `getTransactions`, `getHistory`, `addDebt`, `addPayment`, `editTransaction`, `deleteTransaction`, `clearHistory` (all take `scriptUrl`).
- `src/configs/appsScriptSource.ts` (309 lines) — exports `APPS_SCRIPT_CODE`; only used by SetupGuideModal.
- `src/configs/types.ts:27-28` `ConnectionSettings { scriptUrl; useLocalFallback }`.
- `src/hooks/useDebtStore.ts` (840 lines), business logic, not UI:
  - `:5-64` `INITIAL_DEMO_TRANSACTIONS` (demo-1..demo-8, ids `demo-*`).
  - `:86` `updateSettings(scriptUrl, useLocalFallback)` type; `:102` `syncLocalToSheets` type.
  - `:117-136` localStorage helpers, key `debt_tracker_local_transactions`.
  - `:227-228` settings read from localStorage keys `debt_tracker_script_url`, `debt_tracker_use_local`.
  - `:255, 318, 421, 491, 586-589, 642-645, 695, 740, 806` branches on `useLocalFallback` / `!scriptUrl` / `id.startsWith('demo-')`.
  - `:392-412` `updateSettings` (writes both localStorage keys).
  - `:738-779` `syncLocalToSheets` migration.
- `src/main.tsx` — no legacy references (renders `App` inside `ErrorBoundary`).
- `src/components/DebtorDetailScreen.tsx`, `PWAUpdateBanner.tsx`, `ErrorBoundary.tsx`, `StatusToast.tsx`, `AddTransactionModal.tsx` — no legacy UI text (only generic copy).

### 2. App.tsx screen switching and header

- No router. Screen switch is a zustand value: `activeDebtorName` (`src/App.tsx:35`). `src/App.tsx:192-210` `AnimatePresence mode="wait"`: truthy → `DebtorDetailScreen` (`:193-202`), falsy → dashboard (`:204-210`).
- Header: `src/App.tsx:212` `<header id="dashboard-header">`, inside the dashboard branch only.
  - Brand block `:219-235` (logo, `app-brand-name`, subtitle `:231-233`).
  - Action buttons flex div `:238-260` — sign-out button fits here, next to `btn-sync-reload` / `btn-settings-setup`.
  - User email fits under the brand subtitle (`:231-233`) or as a line in the connection card area (`:264-297`).
- Not checked: the DebtorDetailScreen has its own header; it was not read.

### 3. Modal and toast patterns

- Setup modal shape (copy this): `src/components/SetupGuideModal.tsx:44` `if (!isOpen) return null;`, outer `:47` `<div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm">`, inner `motion.div` `:48-54` (`initial/animate/exit` opacity+scale+y, `w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto`), header `:56`, close button `:67-71`.
- Confirm dialogs (no `isOpen`, use AnimatePresence in App): `src/App.tsx:621-635` outer `fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4`, click on backdrop closes, inner `stopPropagation` (`:634`). Body scroll lock `src/App.tsx:61-67`.
- Import: `motion/react` (`AnimatePresence`, `motion`).
- StatusToast: `src/components/StatusToast.tsx:6` — no props. Reads store `notification` and `clearNotification`. Shows `notification.message`, type `success | error | info` (`:30-36`). Auto-dismiss 5000 ms (`:12-14`). Trigger: `showToast(message, type)` from store (`src/App.tsx:39`). Rendered at `src/App.tsx:735`.

### 4. Vite / PWA

- `vite.config.ts:6-62` `defineConfig(() => ({ plugins: [react(), tailwindcss(), VitePWA({...})] }))`.
- `:12` `registerType: 'autoUpdate'`; `:13` includeAssets; `:14-41` manifest (`display: standalone`, icons `icons/pwa-192x192.png`, `icons/pwa-512x512.png`).
- `:42-55` workbox: `globPatterns` `:43` (`**/*.{js,css,html,ico,png,svg,woff2}`); one `runtimeCaching` entry `:44-54` — `fonts.googleapis.com`, `CacheFirst`, cache `google-fonts-cache`.
- No `navigateFallback` set (plugin default). `:56-58` `devOptions.enabled: false`.
- No `define`, no `loadEnv`, no `process.env`. `src/` has no `import.meta.env` use.
- `src/vite-env.d.ts:1-2` — `/// <reference types="vite/client" />` and `/// <reference types="vite-plugin-pwa/client" />`. No custom `ImportMetaEnv` type.

### 5. CI workflows (.github/workflows/)

- `firebase-hosting-merge.yml` — on `push` to `main`. Job `build_and_deploy`, `ubuntu-latest`:
  1. `actions/checkout@v4`
  2. `npm ci && npm run build`
  3. `FirebaseExtended/action-hosting-deploy@v0` with `channelId: live`, `projectId: app-debt-tracker`.
  - Secrets: `GITHUB_TOKEN` (repoToken), `FIREBASE_SERVICE_ACCOUNT_APP_DEBT_TRACKER`.
- `firebase-hosting-pull-request.yml` — on `pull_request`, permissions `checks/pull-requests: write`, `contents: read`. Job `build_and_preview`, guard: head repo equals this repo.
  1. `actions/checkout@v4`
  2. `npm ci && npm run build`
  3. `FirebaseExtended/action-hosting-deploy@v0` with `projectId: app-debt-tracker` (preview channel).
  - Secrets: `GITHUB_TOKEN`, `FIREBASE_SERVICE_ACCOUNT_APP_DEBT_TRACKER`.
- No `env:` block. No lint, typecheck or test step in CI (`npm run lint` is `tsc --noEmit`, `package.json`, not run in CI).

### 6. README.md and docs/

- `README.md` headings:
  - `:3` intro: stores data in Google Sheets or offline localStorage.
  - `:7-17` Tech Stack (`:13` "Backend: Google Apps Script Web App → Google Sheets").
  - `:21-22` Prerequisites (Google account for Sheets).
  - `:36-45` "2. Local Development" — `:42` Demo / Local Mode, localStorage.
  - `:46-84` "3. Google Apps Script Setup (optional — for Sheets sync)" with subsections `3a` `:50-54`, `3b` `:55-65` (`:62` copies `src/configs/appsScriptSource.ts`), `3c` `:60-65`, `3d` `:66-74` (deploy as Web App), `3e` `:75-84` (connect the app, Configs screen).
  - `:85-124` "4. Firebase Setup" (keep).
  - `:160-184` "7. Project Structure" — `:165-166` `api.ts`, `appsScriptSource.ts`; `:169` `useDebtStore.ts` "local + Sheets modes"; `:179` `SetupGuideModal.tsx`.
  - `:197-210` "9. Google Sheet Column Schema".
- `docs/` (3 files, change notes from earlier work; history only, no setup guide):
  - `docs/2026-10-28-06-05-04-history-desc-multi-amount-accent-search.md:44` mentions Sheets `getHistory`.
  - `docs/2026-10-28-06-16-49-remove-unused-code-and-imports.md:33` "Do not touch the backend string in appsScriptSource.ts".
  - `docs/2026-10-28-06-24-01-clear-history-keep-debt.md:14-44` Apps Script `clearHistory` action, re-paste/deploy note.

### 7. .env files

- None in the repo root (`ls -a` shows no `.env*`). Only `.firebaserc`, `firebase.json` and `.gitignore` are dotfiles of the Firebase/config kind.

### 8. graphify-out/

- Committed: `git ls-files graphify-out` lists tracked files, e.g. `graphify-out/GRAPH_REPORT.md`, `graphify-out/2026-10-28/graph.json`, `graphify-out/2026-10-28/manifest.json`, `graphify-out/.graphify_labels.json`. Output was cut at 10 lines by `head`; more may exist.

## Sources

- none (codebase-only research)

## Not Found

- The DebtorDetailScreen header and any sign-out area inside it were not read.
- `SetupGuideModal.tsx:219-289` code tab was checked only by grep, not read line by line.

## Open Questions

- none
