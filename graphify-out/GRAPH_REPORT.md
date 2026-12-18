# Graph Report - app-debt-tracker  (2026-12-18)

## Corpus Check
- 36 files · ~46,344 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 4, .example 1, .rules 1)

## Summary
- 270 nodes · 394 edges · 21 communities (19 shown, 2 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `40abb4d3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- App.tsx
- useDebtStore.ts
- compilerOptions
- useAuthStore.ts
- CLAUDE.md
- Title: Plan — Clear history per person and for everyone, keep existing debt
- Plan — Replace Apps Script + local mode with Firebase Auth + Firestore
- Findings
- dependencies
- Findings
- Debt Tracker
- Coding Conventions
- R-03 — Research — Firebase JS SDK (Auth email/password + Firestore) for a React 19 / Vite 6 PWA
- Pipeline run — Firebase Auth + Firestore migration
- Plan v2 — Spec revision: remove sign-up (single user)
- INDEX.md
- Additional Information
- scripts
- Title: Plan — History newest-first, many amounts in Add form, accent-free name search
- Title: Plan — Remove unused code and imports

## God Nodes (most connected - your core abstractions)
1. `useDebtStore` - 22 edges
2. `Plan — Replace Apps Script + local mode with Firebase Auth + Firestore` - 15 edges
3. `compilerOptions` - 14 edges
4. `Coding Conventions` - 13 edges
5. `App()` - 11 edges
6. `Debt Tracker` - 11 edges
7. `lucide-react` - 9 edges
8. `react` - 9 edges
9. `Findings` - 9 edges
10. `Title: Plan — History newest-first, many amounts in Add form, accent-free name search` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Task List` --references--> `AuthScreen()`  [INFERRED]
  ccs-runs/2026-12-18-firebase-auth-firestore-migration/plan.md → src/components/AuthScreen.tsx
- `2. App.tsx screen switching and header` --references--> `DebtorDetailScreen()`  [INFERRED]
  ccs-runs/2026-12-18-firebase-auth-firestore-migration/research/R-02-ui-config-ci.md → src/components/DebtorDetailScreen.tsx
- `Approach Summary / Goal` --references--> `DebtorDetailScreen()`  [INFERRED]
  docs/2026-10-28-06-05-04-history-desc-multi-amount-accent-search.md → src/components/DebtorDetailScreen.tsx
- `Functional Requirements` --references--> `Debtor`  [INFERRED]
  docs/2026-10-28-06-16-49-remove-unused-code-and-imports.md → src/configs/types.ts
- `Task List` --references--> `Debtor`  [INFERRED]
  docs/2026-10-28-06-16-49-remove-unused-code-and-imports.md → src/configs/types.ts

## Import Cycles
- None detected.

## Communities (21 total, 2 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.09
Nodes (24): devDependencies, prettier, tailwindcss, @types/node, @types/react, @types/react-dom, typescript, vite (+16 more)

### Community 1 - "App.tsx"
Cohesion: 0.20
Nodes (16): lucide-react, motion, react, App(), AddTransactionModal(), AddTransactionModalProps, AuthScreen(), DebtorDetailScreen() (+8 more)

### Community 2 - "useDebtStore.ts"
Cohesion: 0.16
Nodes (23): Approach Summary / Goal, Code Spec, Conventions for this spec, Reuse, EditTransactionModalProps, createTransaction(), deleteTransaction(), replaceTransactions() (+15 more)

### Community 3 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+6 more)

### Community 4 - "useAuthStore.ts"
Cohesion: 0.17
Nodes (12): firebase, zustand, app, auth, db, firebaseConfig, missing, AuthState (+4 more)

### Community 6 - "Title: Plan — Clear history per person and for everyone, keep existing debt"
Cohesion: 0.20
Nodes (9): Approach Summary / Goal, Files in Scope, Functional Requirements, Non-Functional Requirements, Open Questions / Blockers, Risks & Assumptions, Status, Task List (+1 more)

### Community 7 - "Plan — Replace Apps Script + local mode with Firebase Auth + Firestore"
Cohesion: 0.15
Nodes (12): Context, Files in Scope, Functional Requirements, Non-Functional Requirements, Open Questions / Blockers, Plan — Replace Apps Script + local mode with Firebase Auth + Firestore, References, Risks & Assumptions (+4 more)

### Community 8 - "Findings"
Cohesion: 0.15
Nodes (12): 1. Store state (`src/hooks/useDebtStore.ts`), 2. `src/configs/api.ts` exports, 3. `src/configs/types.ts`, 4. IDs, createdAt, derived data, 5. localStorage (`src/`), 6. Clear history (keep debt), Findings, Not Found (+4 more)

### Community 9 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, firebase, lucide-react, motion, react, react-dom, @tailwindcss/vite, vite (+2 more)

### Community 10 - "Findings"
Cohesion: 0.12
Nodes (15): 2. App.tsx screen switching and header, 3. Modal and toast patterns, 4. Vite / PWA, 5. CI workflows (.github/workflows/), 6. README.md and docs/, 7. .env files, 8. graphify-out/, Findings (+7 more)

### Community 11 - "Debt Tracker"
Cohesion: 0.11
Nodes (18): 1. Clone & Install, 2. Local Development, 3. Firebase Config, 4. Firebase Hosting Setup, 4a. Create a Firebase project, 4b. Enable Firebase Hosting, 4c. Log in with the Firebase CLI, 4d. Link the project (+10 more)

### Community 12 - "Coding Conventions"
Cohesion: 0.11
Nodes (15): 1. Legacy references in src/, Code Order in a File, Coding Conventions, Comments, Errors, Firebase, Folders, Format (Prettier) (+7 more)

### Community 13 - "R-03 — Research — Firebase JS SDK (Auth email/password + Firestore) for a React 19 / Vite 6 PWA"
Cohesion: 0.29
Nodes (6): Findings, Not Found, Open Questions, Question, R-03 — Research — Firebase JS SDK (Auth email/password + Firestore) for a React 19 / Vite 6 PWA, Sources

### Community 14 - "Pipeline run — Firebase Auth + Firestore migration"
Cohesion: 0.33
Nodes (5): Decisions (from the user), Notes, Pipeline run — Firebase Auth + Firestore migration, Request, Stages

### Community 15 - "Plan v2 — Spec revision: remove sign-up (single user)"
Cohesion: 0.40
Nodes (4): Code Spec changes, Plan v2 — Spec revision: remove sign-up (single user), Risk, Test Case changes

### Community 17 - "Additional Information"
Cohesion: 0.22
Nodes (8): Additional Information, Commands, Config, Data and auth, Hosting and CI, Notes, PROJECT OVERVIEW, What the app does

### Community 18 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, clean, dev, format, lint, preview

### Community 22 - "Title: Plan — History newest-first, many amounts in Add form, accent-free name search"
Cohesion: 0.20
Nodes (9): Approach Summary / Goal, Files in Scope, Functional Requirements, Non-Functional Requirements, Open Questions / Blockers, Risks & Assumptions, Status, Task List (+1 more)

### Community 48 - "Title: Plan — Remove unused code and imports"
Cohesion: 0.20
Nodes (9): Approach Summary / Goal, Files in Scope, Functional Requirements, Non-Functional Requirements, Open Questions / Blockers, Risks & Assumptions, Status, Task List (+1 more)

## Knowledge Gaps
- **6 isolated node(s):** `@types/node`, `@types/react`, `@types/react-dom`, `prettier`, `tailwindcss` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 170 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Findings` connect `Findings` to `Coding Conventions`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **What connects `@types/node`, `@types/react`, `@types/react-dom` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08615384615384615 - nodes in this community are weakly interconnected._
- **Why does `1. Legacy references in src/` connect `Coding Conventions` to `App.tsx`, `useDebtStore.ts`, `Findings`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `DebtorDetailScreen()` connect `App.tsx` to `Findings`, `Title: Plan — History newest-first, many amounts in Add form, accent-free name search`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `Findings` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._