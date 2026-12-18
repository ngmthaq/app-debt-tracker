# Debt Tracker

A mobile-first PWA for tracking personal loans and debts. Sign in with email and password; each user's records live in **Cloud Firestore** and sync live across devices. Works offline. Hosted on Firebase Hosting.

---

## Tech Stack

- **Frontend:** React 19 + Vite + Tailwind CSS v4
- **State:** Zustand
- **Animations:** Motion (motion/react)
- **PWA:** vite-plugin-pwa (Workbox)
- **Backend:** Firebase Authentication + Cloud Firestore
- **Hosting:** Firebase Hosting

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Firebase CLI](https://firebase.google.com/docs/cli): `npm install -g firebase-tools`
- A Google account (for Firebase)

---

## 1. Clone & Install

```bash
git clone <your-repo-url>
cd app-debt-tracker
npm install
```

---

## 2. Local Development

```bash
npm run dev
```

The app starts at `http://localhost:3000`. It needs the Firebase config from section 3 in `.env.local` before it will start.

---

## 3. Firebase Config

1. In the [Firebase console](https://console.firebase.google.com), open **Build → Authentication → Sign-in method** and enable **Email/Password**.
   Then open **Authentication → Users → Add user** and add your own email and password. Also turn off **Authentication → Settings → User actions → Enable create (sign-up)** so nobody else can register.
2. Open **Build → Firestore Database** and create a database.
3. Copy `.env.example` to `.env.local` and fill in the values from **Project settings → Your apps → Web app**.
4. For deploys from GitHub Actions, add the same 6 `VITE_FIREBASE_*` keys as repository secrets.
5. Deploy the security rules (each user can only read and write `users/{their uid}/**`):

```bash
firebase deploy --only firestore:rules
```

---

## 4. Firebase Hosting Setup

### 4a. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com).
2. Click **Add project**, name it (e.g. `app-debt-tracker`), and follow the wizard.
3. You do **not** need Google Analytics for this project.

### 4b. Enable Firebase Hosting

1. In the Firebase console, open your project.
2. Go to **Build → Hosting** in the left sidebar.
3. Click **Get started** and follow the setup steps (you can skip the SDK snippets).

### 4c. Log in with the Firebase CLI

```bash
firebase login
```

### 4d. Link the project

```bash
firebase use --add
```

Select the Firebase project you created and give it the alias `default`. This writes `.firebaserc`.

Alternatively, edit `.firebaserc` manually:

```json
{
  "projects": {
    "default": "your-firebase-project-id"
  }
}
```

---

## 5. Build & Deploy

### Build

```bash
npm run build
```

Output goes to the `dist/` folder.

### Deploy to Firebase Hosting

```bash
firebase deploy --only hosting
```

Firebase will upload `dist/` and print the live URL (e.g. `https://app-debt-tracker.web.app`).

### One-liner (build + deploy)

```bash
npm run build && firebase deploy --only hosting
```

---

## 6. PWA Behaviour

- The app is installable on iOS (Add to Home Screen) and Android (Install App prompt).
- All static assets are precached by the Workbox service worker on first load.
- When a new version is deployed, a **"Update Available"** banner appears at the bottom of the screen. Tapping **Update** reloads the app with the latest build.
- iOS Safari auto-zoom on input focus is suppressed via `font-size: 16px` on all inputs.

---

## 7. Project Structure

```
src/
├── configs/
│   ├── firebase.ts         # Firebase app, Auth and Firestore setup
│   ├── firestore.ts        # Firestore reads and writes
│   └── types.ts            # Shared TypeScript interfaces
├── hooks/
│   ├── useAuthStore.ts     # Zustand store — sign in, sign up, reset, sign out
│   └── useDebtStore.ts     # Zustand store — live data and all business logic
├── utils/
│   ├── authErrorMessage.ts # Firebase auth error code → plain message
│   └── normalizeText.ts    # Lowercase + strip Vietnamese accents for search
├── App.tsx                 # Root component + dashboard
├── assets/css/index.css    # Global styles + Tailwind theme
└── components/
    ├── AddTransactionModal.tsx
    ├── AuthScreen.tsx
    ├── DebtorDetailScreen.tsx
    ├── EditTransactionModal.tsx
    ├── PWAUpdateBanner.tsx
    └── StatusToast.tsx
```

---

## 8. Available Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start dev server at `localhost:3000` |
| `npm run build`   | Production build → `dist/`           |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | TypeScript type-check (no emit)      |
| `npm run clean`   | Delete `dist/` and `server.js`       |
