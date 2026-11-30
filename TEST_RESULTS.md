# TEST RESULTS — Personality Quiz BD (factory run, 2026-11-30, 18:00 slot)

## Unit tests — `node tests/test.js`
- **68 passed, 0 failed**
- Coverage: 20-question bank (5 per trait, 1 reverse per trait), EN+BN text on every
  statement, scoring incl. reverse items (all-5s → 80% each; max answers → 100%;
  all-1s → 20% each; min answers → 0%; all-3s → 50%), band boundaries (39/40, 59/60,
  79/80), profile selection (balanced at spread ≤ 15, dominant trait, tie → first
  trait), date validation incl. leap years, Bengali digits, makeResult round-trip,
  strict import validation (version, language, duplicate ids, tampered scores/profile),
  full i18n key coverage for every string the UI uses.

## Smoke tests — `node tests/smoke.mjs` (headless_shell via raw CDP)
- **1280px: 54 passed, 0 failed** — 0 console errors, 0 failed requests, 0 network requests
- **390px: 54 passed, 0 failed** — 0 console errors, 0 failed requests, no horizontal overflow
- Flows verified live in the browser: load + 4 tabs + intro; start → Q1; Next blocked
  without an answer (error shown, stays on Q1); answer + Next → Q2; Prev restores the
  saved answer; all-Agree run → done card, 1 history entry, stored pct 65 on every
  trait, profile `balanced`; Results tab shows "The Balanced All-Rounder", 4 trait
  rows at 65%, 3 strengths, 2 growth tips; History 1 row, compare needs 2 runs;
  second run all-Strongly-disagree → 20% each, compare table shows change −45;
  language toggle → BN tagline + ২০% + ভারসাম্যপূর্ণ সর্বমুখী, persisted `bn`, back to EN;
  export → "Backup downloaded"; bad import (v:9) rejected with data kept; good import
  restores; seeded result survives reload; wrong erase word keeps data; DELETE erases.
- Screenshots: `tests/smoke-1280.png`, `tests/smoke-390.png` (local only — not shipped;
  the push API cannot carry binaries).

## Hand-verified values
- All-Agree (4) on all 20: raw 18/25 per trait → 65% → Balanced All-Rounder.
- All-Strongly-agree (5) on normal + Strongly-disagree (1) on reverse items: 100%.
- All-Strongly-disagree (1) on normal + Strongly-agree (5) on reverse items: 0%.

## Repairs
- None needed: 0 failing checks across unit + both smoke runs on the first full pass.
- One pre-test fix during development: `js/logic.js` used bare `require()` which
  breaks in the browser — changed to a Node/browser dual export (`window.PQLogic`,
  `window.PQData`, `window.PQI18n` in the browser, `module.exports` in Node) and
  verified by the smoke run loading with zero console errors.
- One UX fix during development: `finishQuiz` no longer re-shows the intro card
  alongside the done card.
