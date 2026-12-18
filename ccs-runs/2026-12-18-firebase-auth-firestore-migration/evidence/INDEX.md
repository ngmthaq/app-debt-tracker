# Evidence — Run Task — Replace Apps Script + local mode with Firebase Auth + Firestore

| #   | Stage | Kind  | What                                      | Result | File                                  |
| --- | ----- | ----- | ----------------------------------------- | ------ | ------------------------------------- |
| 1   | build | check | TC-01 `npm run lint`                      | pass   | terminal/01-lint-npm-run-lint.txt     |
| 2   | build | build | TC-02 `npm run build`                     | pass   | terminal/02-build-npm-run-build.txt   |
| 3   | build | check | TC-03 legacy-reference grep on `src/`     | pass   | terminal/03-check-grep-legacy-refs.txt |
| 4   | build | check | TC-04 gitignore + firestore.rules + firebase.json | pass | terminal/04-check-firebase-config.txt |
| 5   | build | browser | TC-05 signed out shows only sign-in form | PASS | screenshots/TC-05-signed-out-form.jpg |
| 6   | build | browser | TC-16 forgot password with empty email   | PASS | screenshots/TC-16-forgot-empty-email.jpg |
| 7   | verify | check | TC-01 `npm run lint` (v2)                  | pass   | terminal/07-lint-npm-run-lint-v2.txt  |
| 8   | verify | build | TC-02 `npm run build` (v2)                 | pass   | terminal/08-build-npm-run-build-v2.txt |
| 9   | verify | check | TC-03 legacy-reference grep on `src/` (v2) | pass   | terminal/09-check-grep-legacy-refs-v2.txt |
| 10  | verify | check | TC-04 gitignore + firestore.rules + firebase.json (v2) | pass | terminal/10-check-firebase-config-v2.txt |
| 11  | verify | browser | TC-09 add debt 100000 + payment 40000 → 60,000 UNPAID, 2 rows payment first | PASS | screenshots/TC-09-debt-and-payment-history.jpg |
| 12  | verify | browser | TC-10 edit payment to 60000 (40,000) then delete (100,000) | PASS | screenshots/TC-10-edit-then-delete-payment.jpg |
| 13  | verify | browser | TC-11 per-person clear history → 1 row "Balance carried over", 100,000 | PASS | screenshots/TC-11-clear-history-per-person.jpg |
| 14  | verify | browser | TC-12 mark fully paid → 0, FULLY PAID | PASS | screenshots/TC-12-mark-fully-paid.jpg |
| 15  | verify | browser | TC-13 reload keeps session and 0 PAID | PASS | screenshots/TC-13-after-reload.jpg |
| 16  | verify | browser | TC-15 cross-uid read → permission-denied | PASS | terminal/11-check-tc15-tc17-console.txt |
| 17  | verify | browser | TC-17 no sign-up in served AuthScreen.tsx (source check) | PASS | terminal/11-check-tc15-tc17-console.txt |
