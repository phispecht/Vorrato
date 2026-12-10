# Progress

## Step 1: Empty app with one screen
Built: an Expo (SDK 58, TypeScript) project in `mobile/` with one screen showing "Vorrato".
Concepts: Metro serves the code from the Mac to Expo Go; a screen is a React component made of `View` and `Text`.

## Refactor: separate styles
Built: moved the styles from `App.tsx` into `styles/App.styles.ts`.
Concepts: a `StyleSheet` can be exported from its own file and imported by the component.

## Step 2a: Inventory list
Built: a "What's at home" screen listing test items grouped by category; code organised under `src/` (`screens/`, `styles/`, `types/`, `data/`).
Concepts: `SectionList` renders a scrollable list with headings; props pass data into a component.

## Step 2b: Local storage
Built: the inventory is stored in SQLite on the phone (`src/services/database.ts`), filled once with the test items.
Concepts: hooks (`useState`, `useEffect`, `useSQLiteContext`) and providers (`SQLiteProvider`).

## Fix: outdated queries after reload
Built: the inventory screen ignores the result of a query that is no longer wanted.
Concepts: the cleanup function returned by `useEffect`; Fast Refresh re-runs effects.

## Database tests
Built: Jest tests (`npm test`) for the database, `groupByCategory` (moved to `src/utils/`) and the
inventory screen's loading.
Concepts: native modules do not run in Jest, so they are replaced (`node:sqlite` adapter, mocked `expo-crypto`).

## Step 3: Take or pick a photo
Built: an "Add groceries" button opening a screen to take or choose one photo and preview it.
Concepts: permissions, `Pressable` for button presses, `Modal`, passing a function as a prop (`onClose`).

## Manual input
Built: an "Add manually" form that saves to the database; same name and compatible units are added together.
Concepts: `TextInput` with state (controlled input), transactions, reloading a list after a change.

## Step 4a: Backend skeleton
Built: a Fastify backend in `backend/` with `GET /health`, settings read from environment variables and tests.
Concepts: environment variables and `.env` files, Fastify's `inject` for testing without a network, Node running TypeScript directly.

## Step 4b: Recognise endpoint
Built: `POST /recognise` takes one photo and returns the items from a recogniser (a fake one for now); checks type and size, cleans the model's answer.
Concepts: multipart uploads, HTTP status codes for client and server errors, not trusting model output, passing the recogniser in so tests can replace it.

## Step 4c: Gemini recogniser
Built: the `Recogniser` implemented with the Gemini API (image in, JSON items out); a 429 answer becomes a rate limit error.
Concepts: structured output with a JSON schema, an SDK client passed in so tests use a fake, secrets only in `.env`. Not yet tried on real photos.
