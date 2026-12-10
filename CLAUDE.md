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
- One step at a time. Keep steps small: ideally 1-3 files and something that can be run and seen on
  the phone.
- Don't add libraries, features or abstractions that weren't asked for. If a library seems needed,
  ask first and say why.
- Never commit or push without asking.
- Secrets (API keys) never go into the app or git: only into a `.env` file on the backend, which is in
  `.gitignore`. Every variable gets a placeholder in `.env.example`.
- Keep this file up to date.

## Communication
- No greetings, pleasantries or trailing summaries.
- Think critically: challenge flawed reasoning and contrast alternatives directly.
- Explain complex concepts carefully: define key terms, give the needed background and reason step by
  step without assuming prior knowledge. No unexplained jargon.
- Surface assumptions and tradeoffs before acting.
- If a request is ambiguous or can be read in more than one way, stop and ask. Don't pick silently.

## Planning
- Before planning or implementing, ask detailed, structured questions about every relevant requirement,
  assumption or design choice that is unspecified or open to interpretation, even if a reasonable
  default exists. Follow up until the decisions are explicit.
- Before writing code, explain in plain words what will be built, which files are created or changed,
  and why. Wait for "ok".
- For non-trivial changes, present the plan and architecture, with concise pseudocode, and wait for
  confirmation.
- Frame tasks as verifiable goals. For multi-step work, list the steps with an explicit check for each.
- Plan the code to be modular, maintainable and extensible.

## After each step
- Explain the new code: what each new file does and any new concept.
- Say exactly how to run and test the step.
- Update `PROGRESS.md` (2-3 lines: what was built, what was learned).

## Code
- High priority: avoid overengineering. Write the simplest readable code that solves the stated problem
  without compromising correctness or efficiency.
- Each file has one clear purpose; don't mix unrelated responsibilities.
- No unnecessary abstractions, trivial helpers, redundant checks, excessive defensive code or broad
  exception handling. Add complexity only for a concrete requirement.
- Keep only strictly necessary runtime safeguards in production code; other checks belong in tests.
- Match the existing style.
- Never hardcode configurable values; use a config file or constants module.
- Aim for backward compatibility (including data already stored on the phone).
- Use clear, descriptive names. Comments are brief and only for non-obvious intent, invariants or
  assumptions.
- Verify behaviour and results against established open-source reference implementations, in any
  language.
- Verify the logic and confirm that the code runs before presenting it. Say what could not be run.

## Tests
- New or changed logic comes with tests in the same step, covering normal, edge and failure cases.
  Name the test files in the plan. Run `npm test` before every commit. If something can't reasonably
  be tested, say so.
- Tests live in `__tests__/` folders next to the code.
- Tests verify correctness; they do not define the whole solution.

## Code structure
- `mobile/App.tsx` and `mobile/index.ts` start the app; all other code lives in `mobile/src/`
  (currently `screens/`, `styles/`, `types/`, `data/`, `services/`, `utils/`, `constants/`).
- Create a folder only when it has a file to hold.
- Each component's styles live in `mobile/src/styles/<Name>.styles.ts` (e.g. `InventoryScreen.tsx` uses `src/styles/InventoryScreen.styles.ts`).
- All types live in `mobile/src/types/`, one file per topic (e.g. `src/types/inventory.ts`). Add types when they
  are needed, not in advance.

## Stack
- App (`mobile/`): React Native with Expo SDK 58, TypeScript, run with Expo Go
- Safe areas (status bar, navigation buttons): react-native-safe-area-context
- Local storage: expo-sqlite; UUIDs from expo-crypto
- Camera and gallery: expo-image-picker
- Navigation: no library yet; the photo and manual-add screens open in React Native's `Modal`
- Backend (`backend/`, from step 4): Node.js 24 with TypeScript run directly (no build step) and Fastify.
  Calls a vision model (Google Gemini free tier first, behind a replaceable module) to recognise
  products in a photo; later also for meal suggestions. Photos are never stored. Tests use Node's
  built-in test runner (`npm test` in `backend/`).

## Run
Needs Node 24 LTS:

    cd mobile
    npx expo start

All checks at once: the `/check` skill (`.claude/skills/check/`).
Type check: `npx tsc --noEmit` (in `mobile/`).
Tests: `npm test` (in `mobile/`). Jest with jest-expo; test files are `__tests__/*.test.ts(x)` next to the code.
Screen tests use @testing-library/react-native (with test-renderer).
Database tests run the real SQL against Node's `node:sqlite`, not against expo-sqlite on a phone.

## Math
- Full derivations; skip no steps, including trivial algebra. Explain every symbol.
- Give the intuition after the formal derivation, not instead of it.
- Distinguish assumptions, definitions, propositions and conclusions.
- Cross-check against theory, and test the maths to confirm the conceptual explanation.
- For empirical or computational claims, state estimator, sample, variables, identifying assumptions and
  limitations.

## Documentation and LaTeX
- Formal academic style for technical documents.
- Consistent LaTeX notation across sections.
- Never invent references. Verify requested references or mark them as unverified.
- Include reproducible build instructions when relevant.

## Backend
Run from `backend/` with Node 24: `npm run dev` (needs `backend/.env`, see `.env.example`),
`npm test`, `npm run typecheck`. Listens on `127.0.0.1` only until the app connects in step 5.
`POST /recognise` (multipart, field `photo`, JPEG/PNG/WebP up to 10 MB) returns `{ items: [...] }`.
The model sits behind the `Recogniser` interface (`src/types/recognition.ts`); `geminiRecogniser.ts` implements it
with `@google/genai`, and `fakeRecogniser.ts` is for tests. Settings: `GEMINI_API_KEY` and `GEMINI_MODEL` in `backend/.env`.
List the models available to a key: `curl -H "x-goog-api-key: $GEMINI_API_KEY" https://generativelanguage.googleapis.com/v1beta/models`
(with the key in the shell variable, not typed into the command).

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
