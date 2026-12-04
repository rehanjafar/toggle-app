# Toggle

A cat-themed personal tracker for habits, tasks, photos, and focus sessions. It runs in your browser without an account or backend.

[Open the hosted demo](https://toggle-eta.vercel.app/)

## Use Toggle

1. Create a local profile. The optional PIN only discourages accidental profile switching; it does not encrypt data or authenticate a user.
2. Check off habits on the weekly grid, give tasks deadlines, or add photos and notes to a date in the journal.
3. In **Hours**, set a finish line for a focus block, add custom tracking fields, and record how it went after the session.

The optional **Diet** tab makes a rough single-item guess from a small keyword table. It does not estimate portions, add up multiple foods, or provide nutrition advice. Unrecognized text uses a fixed placeholder of 250 kcal.

Your entries stay in this browser on this site. There is no cross-device sync or cloud backup. Clearing site data removes them. Photos count toward the browser’s storage quota. If a save fails, Toggle warns that the changes are not persisted; free some space, for example by removing a large photo, and verify the warning clears before leaving the page.

## Run locally

Use Node.js 24.15 or later in the 24.x series (the test runner’s dependencies require a recent Node release).

```sh
npm ci
npm run dev
```

Open the URL that Vite prints. To test, build, and preview the static output:

```sh
npm test
npm run build
npm run preview
```

Tests cover date calculations, calorie matching, profile creation and the local PIN gate, corrupted data, and storage failures. The app-level browser-DOM test uses profiles, habits, tasks, the photo journal, food entries, and an Honest Hour review, then remounts the app to check persistence and profile isolation.

## Code

- `src/App.jsx`: active profile and session.
- `src/components/TrackerApp.jsx`: tab shell, habits, tasks, and saves.
- `src/components/{PhotoJournal,DietSection,HonestHour}.jsx`: feature views.
- `src/lib/`: date, calorie, and storage helpers.
