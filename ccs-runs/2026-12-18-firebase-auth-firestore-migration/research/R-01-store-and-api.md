# R-01 — Research — store, API layer, types, IDs, localStorage, clear history

- From: researcher (`party-mode-researcher`, haiku)
- Research ID: R-01
- Saved to: ccs-runs/2026-12-18-firebase-auth-firestore-migration/research/R-01-store-and-api.md
- Date: 2026-12-18
- Status: complete

## Question

1. useDebtStore.ts: full state shape, every action (signature + one line), which api.ts fn it calls in Sheets mode, what it does in local mode.
2. api.ts: every export with signature, path:line, request/response shape.
3. types.ts: every type/interface with fields.
4. How IDs and createdAt are made (client or server); derived data computed in the store and where.
5. localStorage use in src/ (keys, path:line), PWA/UI vs data/settings.
6. "Clear history" (keep debt): special transaction or deletion, path:line.

## Findings

### 1. Store state (`src/hooks/useDebtStore.ts`)

- State interface: lines 65-79. Initial values: 226-237.
- `settings: ConnectionSettings` (init from localStorage, 226-229)
- `debtors: Debtor[]`
- `namesList: string[]` (autocomplete)
- `history: Transaction[]` (active debtor)
- `activeDebtorName: string | null`
- `isLoading: boolean`, `isLoadingHistory: boolean`
- `error: string | null`
- `notification: { message: string; type: 'success' | 'error' | 'info' } | null`
- Closure-only (not state): `sheetTransactions: Transaction[]` cache of last Sheets ledger — `useDebtStore.ts:115`

Actions (interface 81-109; implementation 222-840). Sheets column = api.ts fn used; Local = what the local branch does.

| Action | Signature | What it does | Sheets | Local |
|---|---|---|---|---|
| initStore | `() => void` (242) | Calls loadAllData on boot | — | — |
| loadAllData | `() => Promise<void>` (250) | Loads whole ledger, derives debtors/namesList | `api.getTransactions` (284) | `getLocalTransactions` + computeDebtors, 400 ms delay (266) |
| loadHistory | `(name: string) => Promise<void>` (314) | Sets activeDebtorName, loads one debtor's rows | `api.getHistory` only if not in cache (356) | filter local rows by name, sort asc |
| closeHistory | `() => void` (385) | Clears activeDebtorName and history | — | — |
| updateSettings | `(scriptUrl, useLocalFallback) => Promise<void>` (392) | Saves settings to localStorage, reloads | — | — |
| addDebt | `(name, amount, note?) => Promise<void>` (414) | Records BORROW | `api.addDebt` (449) | prepend BORROW row to local array (433-434) |
| addPayment | `(name, amount, note?) => Promise<void>` (484) | Records PAYMENT | `api.addPayment` (519) | prepend PAYMENT row (503-504) |
| markFullyPaid | `(name) => Promise<void>` (550) | Pays full balance via addPayment | none direct (calls addPayment, 565) | same as addPayment |
| editTransaction | `(id, name, amount, type, note?) => Promise<void>` (571) | Edits one row | `api.editTransaction` (620) | rewrites row by id (596-604) |
| deleteTransaction | `(id) => Promise<void>` (636) | Deletes one row | `api.deleteTransaction` (667) | filters row out (649) |
| clearHistory | `(name?) => Promise<void>` (683) | Collapses history to one balance row per person | `api.clearHistory` (720) | `collapseHistory` (697-703) |
| syncLocalToSheets | `() => Promise<void>` (738) | Uploads local rows one by one, then switches to Sheets | `api.addDebt`/`api.addPayment` (759-761) | — (reads local) |
| showToast | `(message, type) => void` (791) | Sets notification | — | — |
| clearNotification | `() => void` (795) | Clears notification | — | — |
| getRecordCount | `() => number` (804) | Row count of active backend | — | local rows length (807) |
| getStats | `() => DashboardStats` (815) | Totals from debtors | — | — |

Every write also fires `loadAllData` again after success (e.g. 454, 623, 670).

### 2. `src/configs/api.ts` exports

- `class ApiError extends Error` — `constructor(message: string, status?: number, code?: 'UNSUPPORTED_ACTION')`; fields `status?`, `code?` — lines 6-16
- `export const api` — object with 7 methods, lines 135-262:
  - `getTransactions(scriptUrl: string): Promise<Transaction[]>` — 144-165. GET `${scriptUrl}?action=getAll&t=<ts>`. Response: JSON array of `{id, name, amount, note, type, createdAt}`; normalized (id→String, amount→Number, type→'PAYMENT' else 'BORROW').
  - `getHistory(scriptUrl: string, name: string): Promise<any[]>` — 170-178. GET `?action=getHistory&name=<enc>&t=`. Response: array of `{id, amount, note, type, createdAt}` (unvalidated).
  - `addDebt(scriptUrl, name: string, amount: number, note?: string): Promise<any>` — 183-193. POST body `{action:'addDebt', name, amount, note}`.
  - `addPayment(scriptUrl, name, amount, note?): Promise<any>` — 198-208. POST `{action:'addPayment', ...}`.
  - `editTransaction(scriptUrl, id: string, name, amount, type: 'BORROW'|'PAYMENT', note?): Promise<any>` — 213-230. POST `{action:'editTransaction', id, name, amount, note, type}`.
  - `deleteTransaction(scriptUrl, id: string): Promise<any>` — 235-245. POST `{action:'deleteTransaction', id}`.
  - `clearHistory(scriptUrl, name?: string): Promise<{cleared?: number}>` — 251-261. POST `{action:'clearHistory', name?}`.
- Not exported (private): `DEFAULT_TIMEOUT` 23 (60000 ms), `RETRY_TIMEOUT` 100 (15000 ms), `fetchWithTimeout` 31-59, `parsePayload` 66-89 (throws on `{error}` body and non-JSON), `getJson` 102-109 (one retry on 408), `postJson` 115-125 (text/plain, no retry), `toApiError` 130-133.
- Transport: all calls go to one Apps Script URL (`scriptUrl`), no auth header. Writes are POST with `Content-Type: text/plain`.

### 3. `src/configs/types.ts`

- `type TransactionType = 'BORROW' | 'PAYMENT'` — line 1
- `interface Transaction` — 3-10: `id: string`, `name: string`, `amount: number`, `note?: string`, `type: TransactionType`, `createdAt: string` (ISO or "YYYY-MM-DD HH:mm:ss")
- `interface Debtor` — 12-17: `name: string`, `balance: number`, `lastUpdated: string`, `status: 'PAID' | 'UNPAID'`
- `interface DashboardStats` — 19-24: `totalOutstandingAmount`, `totalDebtors`, `unpaidDebtors`, `fullyPaidDebtors` (all number)
- `interface ConnectionSettings` — 26-29: `scriptUrl: string`, `useLocalFallback: boolean`

### 4. IDs, createdAt, derived data

- Sheets mode: server assigns. GAS uses `Utilities.getUuid()` and `now = new Date().toISOString()` — `src/configs/appsScriptSource.ts:161, 173`. Client only reads `id` and `createdAt` — `api.ts:151-157`.
- Local mode: client assigns.
  - IDs `'local-' + Date.now() + '-' + random` — `useDebtStore.ts:210` (clear), `425`, `495`.
  - Error-fallback IDs `'local-err-' + Date.now()` — `useDebtStore.ts:469`, `535`.
  - createdAt `new Date().toISOString()` — `useDebtStore.ts:430`, `500`, `206` (clear).
  - Demo rows: fixed ids `demo-1`…`demo-8`, `useDebtStore.ts:6-63`.
  - Missing server id in loadHistory fallback: `Math.random().toString()` — `useDebtStore.ts:360`.
- Derived data in the store:
  - `computeDebtors` — `useDebtStore.ts:140-181`: groups by lowercased name, balance = borrows − payments (rounded 2 dp, 172-173), `lastUpdated` = max createdAt (166-169), `status` = UNPAID if balance > 0 else PAID (178).
  - `namesList` — `useDebtStore.ts:261-263` (local) and `287` (Sheets): unique trimmed names.
  - History filter/sort — `useDebtStore.ts:322-324` (local), `342-349` (Sheets, from cache).
  - `getStats` — `useDebtStore.ts:815-838`.
  - Sorting/search of debtors list is in the component, not the store: `src/App.tsx:121-130`.

### 5. localStorage (`src/`)

| Key | Used at | Purpose |
|---|---|---|
| `debt_tracker_script_url` | read `useDebtStore.ts:227`; write `393` | data/settings (Apps Script URL) |
| `debt_tracker_use_local` | read `228`; write `394` | settings (local mode flag, default true) |
| `debt_tracker_local_transactions` | helper read `119` (seeds demo rows `121-124`); write `136`; direct write `775` (sync clears it) | data (the whole local ledger) |

- All three are data/settings. Nothing in `src/` uses localStorage for PWA or UI-only state (grep of `src/` shows only `useDebtStore.ts`; `ConnectionSettings` comment at `types.ts:28`).
- Note: `DebtorDetailScreen.tsx` and `App.tsx` have no storage use.

### 6. Clear history (keep debt)

- Not a deletion and not a special transaction type. It rewrites rows into one balance row per person.
- UI triggers: `src/components/DebtorDetailScreen.tsx:394` (one person) and `src/App.tsx:669` (everyone; `name` undefined).
- Local mode: `collapseHistory` — `useDebtStore.ts:185-220`. For each matched person it sums borrows and payments, then emits one row: `amount = |balance|`, `type = PAYMENT if balance < 0 else BORROW`, `note = 'History cleared'` (balance 0) or `'Balance carried over'`, new `local-…` id and `now` (206-217). Rows of other people and rows with empty names are kept (196-198). Zero-balance people keep a BORROW row of amount 0 so the name stays listed. If no matching person, it shows "No records to clear" (698-702). Store action at `useDebtStore.ts:683-733`.
- Sheets mode: client calls `api.clearHistory` (`api.ts:251-261`), then refreshes (`useDebtStore.ts:720-722`). The logic is on the server: `src/configs/appsScriptSource.ts:216-255` (`action === "clearHistory"`, carried row with `Utilities.getUuid()` at 253, `Math.abs(balance)` at 253).

## Sources

- none (codebase-only research)

## Not Found

- Firebase/Firestore code: none in `src/` (expected, not yet built).
- PWA-specific storage: none found in `src/`.

## Open Questions

- none
