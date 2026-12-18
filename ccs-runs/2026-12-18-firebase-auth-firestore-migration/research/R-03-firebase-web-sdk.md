# R-03 — Research — Firebase JS SDK (Auth email/password + Firestore) for a React 19 / Vite 6 PWA

- From: researcher (`party-mode-researcher`, haiku)
- Research ID: R-03
- Saved to: /Users/ngmthaq/Documents/Repositories/app-debt-tracker/ccs-runs/2026-12-18-firebase-auth-firestore-migration/research/R-03-firebase-web-sdk.md
- Date: 2026-12-18
- Status: complete — items 7 and parts of 2, 3, 4, 5 are unverified or partly verified, marked below

## Question

- Latest stable `firebase` npm version; modular imports (firebase/app, firebase/auth, firebase/firestore).
- Auth: initializeAuth vs getAuth; browserLocalPersistence; onAuthStateChanged; signIn / createUser / sendPasswordResetEmail / signOut; main AuthError codes.
- Firestore: initializeFirestore + persistentLocalCache + persistentMultipleTabManager; enableIndexedDbPersistence deprecated?; onSnapshot with orderBy; addDoc vs setDoc(doc(collection)); serverTimestamp; writeBatch 500 limit; bulk delete.
- Do Firestore writes resolve while offline?
- Owner-only rules, rules_version 2, firebase.json / deploy command.
- Is the web config secret?
- vite-plugin-pwa / service worker notes for Firebase Auth.

## Findings

1. **Version:** `firebase` latest = **13.5.1** (published 2026-12-14). Dist-tag `latest` = 13.5.1 [1]. Modular imports `firebase/app`, `firebase/auth`, `firebase/firestore` — import style confirmed on the Auth page [2]; Firestore subpath imported the same way (not separately fetched).
2. **Auth init:** `getAuth(app)` returns the Auth instance, creating it with default deps if none exists [3]. `initializeAuth(app, deps?)` takes persistence inside `deps`, e.g. `persistence: browserSessionPersistence` [3]. Docs examples use `getAuth()` [2].
3. **Persistence:** Web default is `local` when supported [4]. `browserLocalPersistence` is a Persistence **variable** (localStorage) [3], set via `setPersistence(auth, browserLocalPersistence)` [3][4].
4. **onAuthStateChanged(auth, nextOrObserver)** — signature confirmed [3]. Error/complete callbacks are deprecated [3].
5. **Email/password calls:** `createUserWithEmailAndPassword(auth, email, password)` signs the user in automatically; `signInWithEmailAndPassword(auth, email, password)`; `signOut(auth)` returns a promise [2]. `sendPasswordResetEmail` **not verified** on a fetched page (standard API from knowledge).
6. **AuthError codes** (from `AuthErrorCode` enum in firebase-js-sdk source) [5]:
   - `auth/invalid-credential` (enum INVALID_CREDENTIAL). `INVALID_LOGIN_CREDENTIALS` maps to it [5].
   - `auth/email-already-in-use` (EMAIL_EXISTS) [5]
   - `auth/weak-password` [5]
   - `auth/too-many-requests` (TOO_MANY_ATTEMPTS_TRY_LATER) [5]
   - `auth/network-request-failed` [5]
   - `auth/invalid-email` [5]
   - `auth/user-disabled` [5]
   - `auth/user-not-found`, `auth/wrong-password`, `auth/missing-password` exist in the enum [5]. Whether sign-in returns `invalid-credential` instead of these under email enumeration protection is **not verified**.
7. **Offline persistence (current API):** `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })` — the page's comment says "Use multi-tab IndexedDb persistence" [6]. `enableIndexedDbPersistence` and `enableMultiTabIndexedDbPersistence` are marked deprecated in the JS API reference, and calling them throws if `localCache` is already set [7]. Source is a third-party mirror of the API reference, so confirm on the official reference page. Web offline persistence is off by default [7].
8. **Writes while offline (Q4):** `setDoc` and `addDoc` promises "does _not_ resolve until the data is successfully written to the remote Firestore backend", and "will not resolve for a potentially-long time" when the backend is unreachable [8]. Writes are queued until network returns [6]. So: a write made offline is applied to the local cache right away, but its promise resolves only after server acknowledgement.
9. **addDoc vs setDoc:** `addDoc` lets Firestore generate the ID. `setDoc(doc(collection(db, ...)), data)` creates the ID client-side first. Backend `.add()` and `.doc().set()` are equivalent [9]. Auto IDs do not sort by time; store a timestamp field for ordering [9].
10. **serverTimestamp():** a field value for `updateDoc`/`update` [9]. Use it the same way in `setDoc`/`addDoc` (not separately verified).
11. **writeBatch limit:** "The maximum number of writes allowed in a single WriteBatch is 500" — doc comment in `packages/firestore/src/api/write_batch.ts` [10]. Whether `serverTimestamp`/`increment` count as extra operations is **not verified** (a secondary blog claims they do). Plan chunks well under 500.
12. **Bulk delete:** Web clients are discouraged from deleting whole collections; deletes must be coordinated per document [11]. Server-side: Admin SDK `recursiveDelete` [11]. From the client: chunk into batches (see item 11) [11][10]. `onSnapshot` + `orderBy` — not verified on a fetched page.
13. **Security rules:** `rules_version = '2';` must be the **first line** [12]. A wildcard match `match /{document=**} { allow read, write: if request.auth != null; }` appears as an example, marked "not recommended for production" [12]. The owner-only rule for `users/{userId}/{document=**}` with `request.auth.uid == userId` is standard syntax but **not shown on the fetched page**. Deploy shown as `firebase deploy --only firestore` [12]. The `firebase.json` key layout and `--only firestore:rules` were **not verified** on a fetched page.
14. **Web config secrecy:** Firebase API keys "are OK to include in code or checked-in config files" and "do not need to be treated as secrets" when restricted to Firebase services [13]. Protection comes from Firebase App Check and security rules, not from hiding the key [13]. The page covers `apiKey`; `projectId`/`appId`/`authDomain` are not separately addressed [13].
15. **vite-plugin-pwa / service workers:** Not researched in depth. The `/__/auth/` handler concern applies to redirect/popup sign-in on Firebase Hosting; for email/password with no redirect flow it is **not relevant** (from knowledge, not verified on a fetched page).

## Sources

- [1] npm registry — `npm view firebase` — https://www.npmjs.com/package/firebase — latest 13.5.1
- [2] Firebase Docs — Password authentication (Web) — https://firebase.google.com/docs/auth/web/password-auth — fetched current
- [3] Firebase JS SDK reference — Auth — https://firebase.google.com/docs/reference/js/auth — fetched current (first 100k chars)
- [4] Firebase Docs — Auth state persistence — https://firebase.google.com/docs/auth/web/auth-state-persistence — fetched current
- [5] firebase-js-sdk source — `packages/auth/src/core/errors.ts` — https://github.com/firebase/firebase-js-sdk/blob/main/packages/auth/src/core/errors.ts — main branch
- [6] Firebase Docs — Access data offline (Firestore) — https://firebase.google.com/docs/firestore/manage-data/enable-offline — fetched current
- [7] Firestore JS API reference mirror (deno.land) — `enableIndexedDbPersistence` deprecation — https://doc.deno.land/https://esm.sh/@firebase/firestore@4.16.0/dist/index.d.ts/~/enableIndexedDbPersistence — community mirror, confirm on firebase.google.com
- [8] Firebase JS reference — Firestore (`firestore_.md.txt`) — https://firebase.google.com/docs/reference/js/firestore_.md.txt — setDoc/addDoc
- [9] Firebase Docs — Add data to Cloud Firestore — https://firebase.google.com/docs/firestore/manage-data/add-data — fetched current
- [10] firebase-js-sdk source — `packages/firestore/src/api/write_batch.ts` — https://github.com/firebase/firebase-js-sdk/blob/main/packages/firestore/src/api/write_batch.ts — main branch
- [11] Firebase Docs — Delete data from Cloud Firestore — https://firebase.google.com/docs/firestore/manage-data/delete-data — fetched current
- [12] Firebase Docs — Get started with Cloud Firestore Security Rules — https://firebase.google.com/docs/firestore/security/get-started — fetched current
- [13] Firebase Docs — API keys — https://firebase.google.com/docs/projects/api-keys — fetched current

## Not Found

- Official `manage-persistence` page (404); used `enable-offline` instead.
- Official `auth/errors` reference page: the Auth reference page was truncated and did not show error values; the values come from the source file in [5].
- `sendPasswordResetEmail` body, `onSnapshot`+`orderBy` example, owner-only rules sample, `firebase.json` schema, vite-plugin-pwa notes: not verified on a fetched page.
- Official batched-writes page (`transactions` URL) does not state the 500 cap; the cap is from the source comment [10].

## Open Questions

- none
