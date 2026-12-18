# Coding Conventions

---

## Folders

```
src/
├── main.tsx                 # entry, wraps App in ErrorBoundary
├── App.tsx                  # auth gate (loading → AuthScreen → dashboard) + dashboard
├── assets/css/index.css     # Tailwind import + @theme fonts + global styles
├── configs/
│   ├── firebase.ts          # initializeApp, auth, db (persistent cache); checks env keys
│   ├── firestore.ts         # all Firestore calls (subscribe, create, update, delete, replace)
│   └── types.ts             # shared types (Transaction, TransactionInput, Debtor, …)
├── hooks/
│   ├── useAuthStore.ts      # Zustand: user, sign in / reset / sign out
│   └── useDebtStore.ts      # Zustand: live ledger, derived debtors/history/stats, actions
├── utils/                   # small pure helpers (normalizeText, authErrorMessage)
└── components/              # one component per file
```

## Format (Prettier)

- Semicolons: yes. Quotes: single. Tab size: 2 spaces.
- Line width: 100 chars. Trailing commas: `es5`.
- Run `npm run format` to format `src/`.

## Naming

- Component files and components: PascalCase (`AuthScreen.tsx`).
- Other files: camelCase (`useDebtStore.ts`, `authErrorMessage.ts`).
- Variables and functions: camelCase. Constants: UPPER_SNAKE_CASE (`MAX_BATCH_OPS`).
- Types: `interface` for objects, `type` for unions or derived types (`TransactionInput`). No `I` prefix.
- Booleans start with `is` (`isAuthReady`, `isLoading`).
- Store hooks are named `use…Store` (`useAuthStore`, `useDebtStore`).

## Code Order in a File

1. Imports: React → libraries (`firebase/*`, `lucide-react`, `motion/react`) → local files.
2. Types and interfaces.
3. Constants.
4. Helper functions.
5. The component or main export. Components use `export default function Name()`.

## React and State

- Use function components. Only `ErrorBoundary` is a class.
- Read stores with one selector per value: `useDebtStore((state) => state.x)`.
- Business logic lives in the stores, not in components. Components call store actions.
- Use local `useState` only for UI state (modal open, form fields, search text).

## Firebase

- Only `configs/firebase.ts` and `configs/firestore.ts` import `firebase/firestore`.
- `firebase/auth` is used only in `configs/firebase.ts` and `hooks/useAuthStore.ts`.
- Components never call Firebase directly.
- User data lives under `users/{uid}/…`. Never write `undefined` fields (Firestore rejects them).
- Writes: do not `await` the server in UI flows (offline writes resolve only after the server confirms). Start the write, let the `onSnapshot` listener update the UI, and `.catch` to show an error toast.
- Big multi-doc changes use `writeBatch` in chunks of at most 450 operations.

## Errors

- Auth errors become plain messages with `authErrorMessage(code)`. Never show raw Firebase codes.
- Store actions show a toast on error (`showToast(message, 'error')`).
- A missing `VITE_FIREBASE_*` key throws at start; `ErrorBoundary` shows it.

## Styling and UI

- Use Tailwind classes inline. Theme fonts are in `@theme` in `assets/css/index.css`.
- Icons come from `lucide-react`. Animation uses `motion/react` with `AnimatePresence`.
- Inputs keep `font-size: 16px`. This stops iOS Safari from zooming in.
- The app is mobile-first, with tablet and desktop layouts. Content width is capped at 1200px.

## Security

- Every new collection needs a matching rule in `firestore.rules`. Deploy with `npx firebase-tools deploy --only firestore:rules`.
- No config values in code or the repo. Use only the `VITE_FIREBASE_*` names (`.env.local`, GitHub secrets).

## Comments

- Put a JSDoc block above exported data helpers and non-obvious functions.
- Short `//` comments explain why, not what.

## Imports

- Use relative paths. No barrel (`index.ts`) files. The `@/` alias exists but is not used.

## Testing

- There are no automated tests. Run `npm run lint` and `npm run build` before you finish.
