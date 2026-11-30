# Personality Quiz BD — ব্যক্তিত্ব কুইজ

A free, fully offline bilingual (English / বাংলা) personality quiz. Answer 20 honest statements and get your profile across four traits — Openness, Conscientiousness, Extraversion and Agreeableness — with strengths, growth tips, and a history that shows how your results change over time. No accounts, no servers, no network requests.

## Problem

Most personality quizzes online need an account, show ads, or send your answers to a server. This one runs entirely in your browser: your answers never leave your device, and it works offline, in English or Bangla.

## Features

- **20-statement quiz** — 5 statements per trait, 5-point Likert scale (Strongly disagree → Strongly agree), with 1 reverse-scored item per trait
- **Four-trait scoring** — Openness, Conscientiousness, Extraversion, Agreeableness; raw 5–25 per trait mapped to 0–100% with Low / Moderate / High / Very high bands
- **Profile types** — Curious Explorer, Steady Organiser, Warm Energiser, Caring Connector, or Balanced All-Rounder (when all four scores sit within 15 points)
- **Strengths + growth tips** for your profile, in both languages
- **Progress + resume** — progress bar, previous/next navigation, answer-required validation, resume where you left off
- **History** — every result is saved automatically with date, top trait and scores; delete individual results; compare your last two results trait by trait
- **Copy result** — one-tap plain-text summary for sharing
- **EN/বাংলা toggle** — persisted, with Bengali digits in Bangla mode
- **Data controls** — JSON export, strict-import backup restore (bad files rejected, data kept), typed-DELETE erase
- **Responsive** — verified at 1280px desktop and 390px mobile; zero network requests

## Stack

Vanilla HTML/CSS/JS. No build step, no dependencies, no frameworks. All scoring lives in `js/logic.js` as pure functions (no DOM, no `Date.now()` in scoring).

## Prerequisites

Any modern browser (Chrome, Firefox, Safari, Edge). Nothing to install.

## Install

No install. Open `index.html` directly, or serve the folder:

```bash
cd personality-quiz-bd
python3 -m http.server 8000
# then open http://localhost:8000
```

## Dev commands

None — there is no build. Edit the files and reload.

## Environment

None. There are no API keys, backends, or `.env` files. The app makes zero network requests; all data stays in the browser's `localStorage` under the key `personality-quiz-bd-v1`.

## Testing

Node unit tests (no dependencies) + headless-Chrome smoke tests (raw CDP, no npm deps):

```bash
node tests/test.js            # 68 unit checks
node tests/smoke.mjs 1280     # 54 smoke checks at desktop width
node tests/smoke.mjs 390      # 54 smoke checks at mobile width
```

Hand-verified: all-Agree answers → 65% on every trait → "The Balanced All-Rounder"; all-Strongly-disagree → 20% each; max answers (5 on normal, 1 on reverse items) → 100%; min answers → 0%; language toggle + reload persistence; export → erase → import round-trip; malformed imports rejected with data intact. See `TEST_RESULTS.md`.

## Deployment

Static site — any static host works. GitHub Pages: publish from the `main` branch, root folder.

## Limitations

- This is a short, simplified self-report quiz (20 statements) inspired by the Big Five idea — it is for self-reflection and fun, **not** a clinical or diagnostic test, and its results are not medical advice.
- Results are stored only in the browser's `localStorage`; clearing browser data deletes history. Use the JSON backup to keep results.
- No server-side sync: results do not follow you across devices.

## Status

Complete and verified — see `TEST_RESULTS.md` for the full run record.
