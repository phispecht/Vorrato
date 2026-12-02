# Progress

## Step 1: Empty app with one screen
Built: an Expo (SDK 58, TypeScript) project in `mobile/` with one screen showing "Vorrato".
Concepts: Metro serves the code from the Mac to Expo Go; a screen is a React component made of `View` and `Text`.

## Refactor: separate styles
Built: moved the styles from `App.tsx` into `styles/App.styles.ts`.
Concepts: a `StyleSheet` can be exported from its own file and imported by the component.
