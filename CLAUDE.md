# Vorrato

## Overview
Phone app that keeps an inventory of groceries at home. The main input is a photo: an AI vision model
recognises the products and the user only confirms or corrects the list. Manual input is a fallback.
From the inventory the app:
1. suggests recipes (items expiring soon first),
2. shows what is at home while out shopping,
3. lets items be marked as used (manually or "I cooked this"),
4. builds a shopping list.

## Working rules (most important)
- One step at a time. Before writing code, explain in plain words what will be built, which files are
  created or changed, and why. Wait for "ok".
- Keep steps small: ideally 1-3 files and something that can be run and seen on the phone.
- After each step, explain the new code: what each new file does and any new concept. Short, clear,
  no unexplained jargon.
- Say exactly how to run and test the step.
- New or changed logic comes with tests in the same step, covering normal, edge and failure cases.
  Name the test files in the plan. Run `npm test` before every commit. If something can't reasonably
  be tested, say so.
- Don't add libraries, features or abstractions that weren't asked for. If a library seems needed,
  ask first and say why.
- Never commit or push without asking.
- Secrets (API keys) never go into the app or git: only into a `.env` file on the backend, which is in
  `.gitignore`. Every variable gets a placeholder in `.env.example`.
- Update `PROGRESS.md` after each step (2-3 lines: what was built, what was learned).
- Keep this file up to date.

## Code structure
- `mobile/App.tsx` and `mobile/index.ts` start the app; all other code lives in `mobile/src/`
  (currently `screens/`, `styles/`, `types/`, `data/`, `services/`, `utils/`).
- Create a folder only when it has a file to hold.
- Each component's styles live in `mobile/src/styles/<Name>.styles.ts` (e.g. `InventoryScreen.tsx` uses `src/styles/InventoryScreen.styles.ts`).
- All types live in `mobile/src/types/`, one file per topic (e.g. `src/types/inventory.ts`). Add types when they
  are needed, not in advance.

## Stack
- App (`mobile/`): React Native with Expo SDK 58, TypeScript, run with Expo Go
- Safe areas (status bar, navigation buttons): react-native-safe-area-context
- Local storage: expo-sqlite; UUIDs from expo-crypto
- Backend (from step 4): calls the Claude API for image recognition and meal suggestions.
  Node.js/TypeScript recommended, not yet decided.

## Run
Needs Node 24 LTS:

    cd mobile
    npx expo start

Type check: `npx tsc --noEmit` (in `mobile/`).
Tests: `npm test` (in `mobile/`). Jest with jest-expo; test files are `__tests__/*.test.ts(x)` next to the code.
Screen tests use @testing-library/react-native (with test-renderer).
Database tests run the real SQL against Node's `node:sqlite`, not against expo-sqlite on a phone.

## Plan (one step at a time, in this order)
1. Empty Expo app with one screen, running on the phone
2. Inventory screen ("What's at home"): locally stored list, grouped for quick checking while shopping
   (a few test items in code at first)
3. Take a photo or pick one from the gallery
4. Small backend with one endpoint: photo in, recognised products with quantities out (Claude vision)
5. Confirm screen: edit, delete, add missing items, then save to the inventory
6. Estimated expiry date per item (default per category)
7. Recipe suggestions (backend endpoint + recipe screen, expiring items first)
8. "I cooked this" removes used ingredients, plus a quick swipe for "used up"
9. Shopping list from used-up and low items
10. Notification when something is about to expire (may need a development build instead of Expo Go)

## Household sharing (later, around after step 6)
Several people share one inventory. Needs a backend with a shared database (PostgreSQL), accounts,
invitations and syncing; the phone database then serves as the offline copy. Prepare from step 2b on:
- items have a UUID as ID
- each item records when it was last changed
- removed items are marked as removed, not deleted
- all database code stays in `mobile/src/services/database.ts`

## Later (not now)
Import digital receipts from German supermarkets (REWE eBon, Lidl Plus, Aldi), receipt and barcode
scanning, short yes/no check-ins ("The milk is 6 days old. Still there?"), counter for money and food
saved, compare a fridge photo with the inventory, learn from buying habits.
