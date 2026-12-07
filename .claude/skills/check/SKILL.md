---
name: check
description: Run Vorrato's checks (tests, types, Expo health, Android bundle). Use before a commit or when asked to verify the app.
---

Run these in `mobile/`, with Node 24:

1. `npm test`
2. `npx tsc --noEmit`
3. `npx expo-doctor`
4. `npx expo export --platform android --output-dir <temporary folder outside the project>`

Run all four even if one fails. Report each as passed or failed, with the error output for failures.
Don't fix anything, commit or push without being asked.
Say that these checks don't replace testing on the phone.
