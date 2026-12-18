# Plan v2 — Spec revision: remove sign-up (single user)

- Spec version: v2 (changes on top of `plan.md` v1; all other items unchanged)
- Reason: the user asked to remove sign-up; only the owner has an account for now. Plus one review fix (sign-out error).
- Approved by the user: 2026-12-18

## Code Spec changes

| ID | Before (v1) | After (v2) |
| --- | --- | --- |
| CS-08 `src/hooks/useAuthStore.ts` | actions include `signUp(email, password)` | `signUp` removed (state type, implementation, `createUserWithEmailAndPassword` import) |
| CS-09 `src/utils/authErrorMessage.ts` | maps `auth/email-already-in-use`, `auth/weak-password` | those two entries removed |
| CS-11 `src/components/AuthScreen.tsx` | Sign in / Create account mode toggle | sign-in form + "Forgot password?" only; no mode state, no "Create account" text |
| CS-12 `src/App.tsx` (review fix) | `onClick={() => signOut()}` — rejection not handled | catch the error and `showToast(message, 'error')` |
| CS-13 `README.md` | Firebase setup: enable Email/Password | also: add the user in Authentication → Users → Add user; turn off Authentication → Settings → User actions → "Enable create (sign-up)" |

## Test Case changes

| ID | Change |
| --- | --- |
| TC-07 | replaced by TC-17 |
| TC-08 | replaced by TC-17 |
| TC-17 (new) | browser (manual), signed out: open `http://localhost:3000` → sign-in form shows; no "Create account" button or sign-up text |
| TC-01…TC-04 | re-run (check) |

## Risk

- Hiding sign-up in the UI does not block the Firebase sign-up API; the user must turn it off in the console. Rules still keep other users out of this user's data.
