# FinTrack — Budget Tracking Website (Angular 21)

Implements the "Budget Tracking Website" HCI project, following the FinTrack design.

## Run
```bash
npm install
npm start          # http://localhost:4200
```

## Connecting Firebase (the only missing step)
1. Firebase Console → create a project → add a **Web app** → copy `firebaseConfig`.
2. Paste it into `src/environments/environment.ts`.
3. Enable **Authentication** → Email/Password and Google.
4. Create a **Firestore** database and publish `firestore.rules`.

Until step 2 is done the app runs in *local demo mode* (localStorage, a banner is shown).
Once real values are pasted it switches to Firebase automatically.

Firestore layout: `users/{uid}` (profile) · `users/{uid}/transactions` · `/budgets` · `/goals`.

## Requirements map
| Requirement | Where |
|---|---|
| Reactive forms + validation | `features/forms/*`, `features/auth`, `features/settings` |
| Firebase (Auth + Firestore) | `core/backend/firebase-*.backend.ts` |
| 5+ pages | Dashboard, Transactions, Expenses, Income, Budgets, Goals, Reports, Settings |
| Data binding, directives, pipes | signals/templates, `shared/directives`, `shared/pipes` (money, initials, friendlyDate) |
| Services + DI | `core/services/*` (Auth, Profile, Transaction, Budget, Goal, Finance, Notification…) |
| Guards | `core/services/auth.guard.ts` |
