# Pipeline run — Firebase Auth + Firestore migration

## Request

Remove all Apps Script code. Use Firebase Firestore and Firebase Authentication instead.
Firebase project: `app-debt-tracker`.

## Decisions (from the user)

- Auth: email + password.
- Data: each user has own data at `users/{uid}/transactions`. Rules allow only the owner.
- Local mode: removed. Sign-in required. No import of old data.
- Config: `VITE_FIREBASE_*` env vars from `.env.local`; `.env.example` lists key names only.

## Stages

| Stage  | Status          | Output |
| ------ | --------------- | ------ |
| build  | ✅ done         | plan.md, plan-2.md (spec v2: no sign-up); review accepted; TC-01…04 PASS, TC-05, 09–13, 15–17 PASS; TC-06, TC-14 manual for user; TC-07/08 replaced by TC-17 |
| verify | ⏭ skipped       | browser cases already run inside build (evidence/) |
| commit | ✅ done         | 47195a6 on main (user chose main, no branch) |
| ship   | ✅ done         | pushed 47195a6 to main (no PR, user choice); live deploy run 50323761743 success |

## Notes

- `.claude/` files are deleted in the working tree (not by this run). Context read from `HEAD`. Not part of any commit.
- `plan` skipped: one story, no ticket system in this repo.
- Firestore rules deployed by the user (2026-12-18). Test debtor "An ccs-test" left in the user's data to remove.
