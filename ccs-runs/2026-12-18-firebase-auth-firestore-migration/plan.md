# Plan — Replace Apps Script + local mode with Firebase Auth + Firestore

- Classification: feature
- Description: Email/password sign-in; each user's transactions live in Firestore at `users/{uid}/transactions`; the app reads them live with `onSnapshot`.
- Approved by the user: 2026-12-18
- Browser for TC-05…TC-16: allowed (Chrome). User does the Firebase console setup before the browser run.

---

## Context

- Today data lives in Google Sheets through an Apps Script web app, or in `localStorage`. Apps Script is slow (15s+ cold start), set up by hand, and has no login (R-01, R-02).
- Goal: one backend (Firebase), sign-in required, data private per user.

## Approach Summary / Goal

- `src/configs/firebase.ts` starts the app, Auth and Firestore (with `persistentLocalCache` + multi-tab manager, so it works offline — R-03 #7) from `VITE_FIREBASE_*`.
- `src/configs/firestore.ts` replaces `api.ts`: all Firestore calls.
- `useDebtStore` subscribes to the user's transactions. Debtors, history and stats are derived from that one cached list with the existing `computeDebtors` / `collapseHistory` logic (R-01 §4, §6). No more reload calls.
- Firestore write promises resolve only after the server confirms, so offline they can hang (R-03 #8). Store actions **start** the write and do not wait for the server; the listener shows the change at once; a `.catch` shows an error toast if the write fails later.
- New `useAuthStore` holds the user and sign-in / sign-up / reset / sign-out. `App.tsx` shows loading → `AuthScreen` → dashboard.

## Functional Requirements

- FR-1: A signed-out user sees only the sign-in screen. They can sign in, create an account, and ask for a password reset email.
- FR-2: A signed-in user's data comes only from `users/{uid}/transactions`. Changes show at once and sync across tabs/devices.
- FR-3: Add debt, add payment, edit, delete, mark fully paid, clear history (one person and everyone) work as before.
- FR-4: Sign-out stops the listener and clears the data in memory.
- FR-5: No Apps Script, Sheets, demo-data or `localStorage` data code is left in `src/`.
- FR-6: Security rules allow a user to read/write only `users/{their uid}/**`.

## Non-Functional Requirements

- Auth errors show plain messages, never raw Firebase codes.
- No config values in the repo; key names only.
- `npm run lint` and `npm run build` pass.

## Files in Scope

- Create: `src/configs/firebase.ts`, `src/configs/firestore.ts`, `src/hooks/useAuthStore.ts`, `src/components/AuthScreen.tsx`, `src/utils/authErrorMessage.ts`, `firestore.rules`, `.env.example`
- Modify: `package.json` (+ lock), `firebase.json`, `.gitignore`, `src/vite-env.d.ts`, `src/configs/types.ts`, `src/hooks/useDebtStore.ts`, `src/App.tsx`, `src/components/EditTransactionModal.tsx` (+ any component text that mentions Sheets), `.github/workflows/firebase-hosting-merge.yml`, `.github/workflows/firebase-hosting-pull-request.yml`, `README.md`
- Delete: `src/configs/api.ts`, `src/configs/appsScriptSource.ts`, `src/components/SetupGuideModal.tsx`

## Code Spec

- Spec version: v1

| ID | File | Action | Signature / Shape | Data Flow | Error Handling |
| --- | --- | --- | --- | --- | --- |
| CS-01 | `package.json` | modify | add dependency `firebase` (13.x) via `npm install firebase` | — (R-03 [1]) | — |
| CS-02 | `.env.example`, `.gitignore`, `src/vite-env.d.ts` | create / modify | `.env.example`: `VITE_FIREBASE_API_KEY=`, `VITE_FIREBASE_AUTH_DOMAIN=`, `VITE_FIREBASE_PROJECT_ID=`, `VITE_FIREBASE_STORAGE_BUCKET=`, `VITE_FIREBASE_MESSAGING_SENDER_ID=`, `VITE_FIREBASE_APP_ID=` (empty values). `.gitignore`: add `!.env.example` after `.env*`. `vite-env.d.ts`: `interface ImportMetaEnv` with those 6 keys as `readonly string`, and `interface ImportMeta { readonly env: ImportMetaEnv }` | — | — |
| CS-03 | `firestore.rules`, `firebase.json` | create / modify | rules: `rules_version = '2';` then `service cloud.firestore { match /databases/{database}/documents { match /users/{userId}/{document=**} { allow read, write: if request.auth != null && request.auth.uid == userId; } } }` — all else denied. `firebase.json`: add top-level `"firestore": { "rules": "firestore.rules" }` | — (R-03 [12]) | — |
| CS-04 | `.github/workflows/firebase-hosting-merge.yml`, `.github/workflows/firebase-hosting-pull-request.yml` | modify | the `npm ci && npm run build` step gets an `env:` block mapping each of the 6 `VITE_FIREBASE_*` keys to `${{ secrets.VITE_FIREBASE_* }}` (same name) | — (R-02 §5) | — |
| CS-05 | `src/configs/firebase.ts` | create | `export const app: FirebaseApp`, `export const auth: Auth` (`getAuth(app)`), `export const db: Firestore` (`initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })`) | read `import.meta.env` → check all 6 keys non-empty → `initializeApp({ apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId })` (R-03 #2, #7) | any key missing → `throw new Error('Missing Firebase config: <missing KEY names, comma-separated>. Add them to .env.local.')` (ErrorBoundary shows it) |
| CS-06 | `src/configs/firestore.ts` | create (JSDoc on each export) | `subscribeTransactions(uid: string, onData: (rows: Transaction[]) => void, onError: (e: Error) => void): Unsubscribe`; `createTransaction(uid: string, input: TransactionInput): Promise<void>`; `updateTransaction(uid: string, id: string, input: TransactionInput): Promise<void>`; `deleteTransaction(uid: string, id: string): Promise<void>`; `replaceTransactions(uid: string, deleteIds: string[], newRows: TransactionInput[]): Promise<void>` | collection `users/{uid}/transactions`. `onSnapshot` → map each doc to `Transaction` (`id = doc.id`, `note` optional). Create: `setDoc(doc(collection(db, ...)), { ...input, createdAt: new Date().toISOString() })` (client ID; `createdAt` stays an ISO string — R-01 §3, R-03 #9). Do not write `note: undefined` (omit the field when empty). Update: `updateDoc` with name/amount/note/type only; keeps `createdAt`. Replace: `writeBatch`, deletes then sets (new rows get new doc IDs + `createdAt` now), chunks of max 450 ops, commit each chunk (R-03 #10, #11) | Firebase errors pass through unchanged; the store turns them into messages |
| CS-07 | `src/configs/types.ts` | modify | remove `ConnectionSettings`; add `export type TransactionInput = Pick<Transaction, 'name' \| 'amount' \| 'note' \| 'type'>` | — | — |
| CS-08 | `src/hooks/useAuthStore.ts` | create (zustand) | state `user: { uid: string; email: string \| null } \| null`, `isAuthReady: boolean`; actions `initAuth(): () => void` (returns unsubscribe), `signIn(email: string, password: string): Promise<void>`, `signUp(email: string, password: string): Promise<void>`, `resetPassword(email: string): Promise<void>`, `signOut(): Promise<void>` | `initAuth` → `onAuthStateChanged(auth, u => set({ user: u ? { uid, email } : null, isAuthReady: true }))`. Others call `signInWithEmailAndPassword` / `createUserWithEmailAndPassword` / `sendPasswordResetEmail` / `signOut` from `firebase/auth` (R-03 #4, #5). Trim the email before sending | on failure: `throw new Error(authErrorMessage(err.code))` so the form shows it |
| CS-09 | `src/utils/authErrorMessage.ts` | create | `export function authErrorMessage(code: string): string` | maps (R-03 #6): `auth/invalid-credential`, `auth/wrong-password`, `auth/user-not-found` → "Wrong email or password."; `auth/email-already-in-use` → "This email already has an account. Sign in instead."; `auth/weak-password` → "Password must be at least 6 characters."; `auth/invalid-email` → "Enter a valid email address."; `auth/too-many-requests` → "Too many tries. Wait a few minutes and try again."; `auth/network-request-failed` → "No connection. Check your network and try again."; `auth/user-disabled` → "This account is disabled."; `auth/missing-password` → "Enter your password."; else → "Something went wrong. Please try again." | — |
| CS-10 | `src/hooks/useDebtStore.ts` | modify | **Remove:** demo data, `localStorage` helpers, `settings`, `updateSettings`, `syncLocalToSheets`, `getRecordCount`, every local/Sheets mode branch, the closure `sheetTransactions` cache, `initStore`, `loadAllData`. **Add:** state `transactions: Transaction[]`; actions `startSync(uid: string): void`, `stopSync(): void`. **Keep signatures:** `loadHistory`, `closeHistory`, `addDebt`, `addPayment`, `markFullyPaid`, `editTransaction`, `deleteTransaction`, `clearHistory`, `showToast`, `clearNotification`, `getStats` (R-01 §1) | `startSync` → stop old listener → `isLoading = true` → `subscribeTransactions(uid, …)`; each snapshot sets `transactions`, `debtors` (`computeDebtors`), `namesList`, `isLoading = false`, and if `activeDebtorName` is set, `history` (filtered by name, same order as today). `loadHistory` / `closeHistory` use the cached list, no network. Write actions call CS-06 **without awaiting the server** (`void promise.catch(...)`), then show the same success toasts as today. `clearHistory` keeps the `collapseHistory` rules (one row per matched person, `amount = \|balance\|`, PAYMENT if balance < 0 else BORROW, notes `'History cleared'` / `'Balance carried over'`, other people kept — R-01 §6) but outputs `deleteIds` + `newRows` for `replaceTransactions`. `stopSync` → unsubscribe, reset `transactions`, `debtors`, `namesList`, `history`, `activeDebtorName`, `error`. If any component used `getRecordCount`, replace with `transactions.length` | listener error → `error = message`, toast "Could not load your data: {message}", `isLoading = false`. Write `.catch` → toast "Could not save: {message}". No matching rows in `clearHistory` → keep toast "No records to clear" |
| CS-11 | `src/components/AuthScreen.tsx` | create | `export default function AuthScreen()` — email + password inputs (`font-size: 16px`), mode toggle "Sign in" / "Create account", "Forgot password?" link, submit button with spinner | submit → `useAuthStore` `signIn` / `signUp`. "Forgot password?" → `resetPassword(email)`. Style like `SetupGuideModal.tsx:47-54` (card, rounded-2xl, slate palette, `motion/react`) (R-02 §3) | thrown message shown inline in red under the form. Empty email on "Forgot password?" → inline "Enter your email first." Reset success → `showToast('Password reset email sent.', 'info')` |
| CS-12 | `src/App.tsx`, `src/components/EditTransactionModal.tsx`, other components with Sheets text | modify / delete | render: `!isAuthReady` → full-screen spinner; `!user` → `<AuthScreen />` + `<StatusToast />`; else the current UI. Effects: on mount `const unsub = initAuth(); return unsub;`; on `user?.uid` change → `startSync(uid)` or `stopSync()`. Header: subtitle "Google Sheets Powered" → user email; remove reload button (`App.tsx:240-250`); "Configs" button → "Sign out" (`LogOut` icon from lucide-react, calls `signOut`); remove connection card (`:263-297`) and `SetupGuideModal`. Clear-history dialog: "local ledger" / "Google Sheet" text → "your records". `EditTransactionModal.tsx:117` "sync with Sheets" → neutral text. Delete `src/components/SetupGuideModal.tsx`, `src/configs/api.ts`, `src/configs/appsScriptSource.ts` | — (R-02 §1, §2) | — |
| CS-13 | `README.md` | modify | remove Apps Script section (`:46-84`), demo/localStorage line (`:42`), Sheet column schema (`:197-210`); update intro (`:3`), tech stack (`:13`), project structure (`:160-184`). Add "Firebase setup": enable Email/Password provider; create Firestore database; copy `.env.example` → `.env.local` and fill from Project settings → Web app; add the 6 `VITE_FIREBASE_*` GitHub Actions secrets; `firebase deploy --only firestore:rules` | — (R-02 §6) | — |

### Conventions for this spec

- Prettier: semicolons, single quotes, 2 spaces, width 100, trailing commas `es5`. Relative imports. No barrel files.
- Only `src/configs/firebase.ts` and `src/configs/firestore.ts` import `firebase/firestore`; `firebase/auth` only in `firebase.ts` and `useAuthStore.ts`. Components never call Firebase; they call store actions.
- Read stores with one selector per value: `useDebtStore((state) => state.x)`.
- Code order: imports → types → constants → helpers → main export. Components: `export default function Name()`.
- No new libraries besides `firebase`. Few comments: only "why", max 2 lines.

## Test Cases

`Testing Workflow: Skip-Testing` → no test files.

| ID | Covers | Type | Preconditions | Steps / Input | Expected Result |
| --- | --- | --- | --- | --- | --- |
| TC-01 | all CS | check | deps installed | `npm run lint` | exit 0 |
| TC-02 | all CS | check | deps installed | `npm run build` | exit 0, `dist/` built |
| TC-03 | FR-5 | check | none | `grep -rniE "apps ?script\|scriptUrl\|useLocalFallback\|localStorage\|sheets" src/` | no matches |
| TC-04 | CS-02, CS-03 | check | none | `git check-ignore .env.example`; read `firestore.rules`, `firebase.json` | `.env.example` not ignored; owner rule present; `firestore` key present |
| TC-05 | FR-1, CS-11, CS-12 | browser (manual) | `.env.local` filled, signed out | 1. Open `http://localhost:3000` | only the sign-in form shows |
| TC-06 | CS-09 | browser (manual) | TC-07 account exists | sign in with that email + wrong password | "Wrong email or password." |
| TC-07 | FR-1 | browser (manual) | Email/Password provider on | Create account `ccs-test+<time>@example.com` / `Test1234!` | dashboard, email in header, empty list |
| TC-08 | CS-09 | browser (manual) | signed out | Create account with password `abc` | "Password must be at least 6 characters." |
| TC-09 | FR-2, FR-3 | browser (manual) | signed in | add debt "An" 100,000, then payment 40,000 | An balance 60,000 UNPAID at once; history 2 rows newest first |
| TC-10 | FR-3 | browser (manual) | TC-09 | edit payment to 60,000, then delete it | balance 40,000, then 100,000 |
| TC-11 | FR-3 | browser (manual) | TC-10 | Clear history for An | 1 row "Balance carried over" 100,000 |
| TC-12 | FR-3 | browser (manual) | TC-11 | Mark An fully paid | balance 0, PAID |
| TC-13 | FR-2 | browser (manual) | signed in | reload page | still signed in, same data |
| TC-14 | FR-4 | browser (manual) | signed in | sign out, then sign in again | sign-in form; then same data |
| TC-15 | FR-6 | browser (manual) | rules deployed by the user | from the browser console, read another uid's path | `permission-denied` |
| TC-16 | CS-11 | browser (manual) | signed out | click "Forgot password?" with empty email | "Enter your email first." |

- Test commands: runner (Haiku) `npm run lint`, `npm run build`, grep; browser runner (Opus) manual on `npm run dev`.

## Reuse

- `computeDebtors` `src/hooks/useDebtStore.ts:140-181`, `collapseHistory` `:185-220`, `getStats` `:815` — R-01.
- `StatusToast` + `showToast`; modal style `src/components/SetupGuideModal.tsx:47-54` — R-02.

## References

| ID | Question | File | Key links |
| --- | --- | --- | --- |
| R-01 | store, API, types, IDs, localStorage, clear history | `research/R-01-store-and-api.md` | `src/hooks/useDebtStore.ts:65-109,140-220`, `src/configs/api.ts:135-262` |
| R-02 | UI places, App layout, PWA config, CI, README | `research/R-02-ui-config-ci.md` | `src/App.tsx:212-297`, `.github/workflows/*.yml` |
| R-03 | Firebase SDK 13.x: auth, Firestore cache, offline writes, rules, API key | `research/R-03-firebase-web-sdk.md` | firebase.google.com docs [2]–[13] |

## Verification

- CLI: TC-01…TC-04, output saved in `evidence/`.
- Browser: TC-05…TC-16 on `npm run dev` after the user allows a browser; screenshots in `evidence/`.

## Risks & Assumptions

- The user must: enable Email/Password in Auth, create the Firestore database, fill `.env.local`, add the 6 GitHub secrets, deploy the rules. Until the secrets exist, CI builds crash at start with the missing-config error.
- Old Sheets / localStorage data is not moved (user's choice).
- The Firestore offline cache stays in IndexedDB after sign-out. Rules and the per-uid path stop other users from seeing it; it is not wiped on a shared device.
- The 400 ms fake delay of local mode is gone.
- Not updated: `.claude/references` (deleted in the working tree), `graphify update`, `docs/` change notes.
- `firebase` 13.5.1 was published 4 days before this run (R-03 [1]).

## Open Questions / Blockers

- none

## Status

- [x] Ready to execute

## Task List

| # | Status | Task | Responsible Role (model) | Spec / TC IDs | Dependencies | Acceptance Criteria | Skills |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | TODO | config, env, rules, CI, firebase + firestore modules, types, auth + debt stores, delete `api.ts` + `appsScriptSource.ts` | developer (sonnet) | CS-01…CS-10 | none | matches CS-01…CS-10 | `guides/CLEAN_CODE/ENTRY_POINT.md` |
| 2 | TODO | `AuthScreen`, `App.tsx`, component texts, delete `SetupGuideModal`, README | developer (sonnet) | CS-11…CS-13 | 1 | matches CS-11…CS-13 | `guides/CLEAN_CODE/ENTRY_POINT.md` |
| 3 | TODO | run CLI TCs | runner (haiku) | TC-01…TC-04 | 2 | every TC PASS | `shared/EVIDENCE.md` |
| 4 | TODO | run browser TCs | browser-runner (opus) | TC-05…TC-16 | 3, user Firebase setup, browser allowed | every TC PASS | `shared/BROWSER_RULES.md` |
