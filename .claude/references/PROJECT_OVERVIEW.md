# PROJECT OVERVIEW

---

- **Project Name**: `Debt Tracker` (package name `app-debt-tracker`)
- **Project Description**: `A mobile-first PWA to track money you lent to people and their payments. The owner signs in with Firebase Auth; data lives in Cloud Firestore.`
- **Programming Languages**: `TypeScript`, `CSS`
- **Frameworks**: `React 19`, `Vite 6`, `Tailwind CSS v4`
- **Package Managers**: `npm`
- **Key Libraries**: `firebase` (Auth + Firestore, modular SDK 13.x), `zustand`, `motion` (motion/react), `lucide-react`, `vite-plugin-pwa`
- **Database**: `Cloud Firestore (users/{uid}/transactions), with the persistent offline cache`
- **Runs Folder**: `ccs-runs/`
- **Testing Workflow**: `Skip-Testing` <!-- Code-First | Test-First | Skip-Testing -->
- **Playwright Check**: `Ask-User` <!-- Always | None | Ask-User -->

> Note: DO NOT change the list format above. Only fill in the values.

## Additional Information

### What the app does

- Sign-in screen (email + password). No sign-up or self-service reset: "Forgot password?" only tells the user to ask the admin. Accounts and password resets are managed in the Firebase console.
- Dashboard of debtors with balance and status (`PAID` / `UNPAID`). Amounts are in VND.
- Adds `BORROW` (lent) and `PAYMENT` (paid back) transactions. Debtor history: edit, delete, mark fully paid, copy summary, clear history (one person or everyone) while keeping the balance.

### Data and auth

| Part | How it works |
| --- | --- |
| Auth | Firebase Auth, email/password. `useAuthStore` follows `onAuthStateChanged`. |
| Data | `users/{uid}/transactions/{id}` with `name`, `amount`, `type`, `note?`, `createdAt` (ISO string). |
| Sync | `useDebtStore.startSync(uid)` runs one `onSnapshot` listener. Debtors, history and stats come from that cached list. |
| Writes | Started without waiting for the server (offline-safe); errors show a toast. |
| Rules | `firestore.rules`: only the owner (`request.auth.uid == userId`) can read/write. Deploy: `npx firebase-tools deploy --only firestore:rules`. |

### Config

- Env keys (names only): `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
- Local: `.env.local` (git-ignored). `.env.example` lists the names. CI: GitHub Actions secrets with the same names.
- `src/configs/firebase.ts` throws a clear error at start if a key is missing.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at `http://localhost:3000` |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Preview the build |
| `npm run lint` | Type check only (`tsc --noEmit`). No ESLint. |
| `npm run format` | Prettier on `src/` |

### Hosting and CI

- Firebase project `app-debt-tracker`. Hosting serves `dist/` as a single-page app.
- GitHub Actions: deploy live on push to `main`, preview channel per PR (`.github/workflows/`).

### Notes

- No automated tests. Checks are `npm run lint`, `npm run build`, and manual browser checks.
- `graphify-out/` holds a code knowledge graph (see `.claude/CLAUDE.md`). Run `graphify update .` after code changes.
- `ccs-runs/` holds run folders and is committed.
