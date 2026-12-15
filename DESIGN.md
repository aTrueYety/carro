# Carro — Design

An iPhone home-screen widget that counts down to our next visit and shows a daily card (question of the day, or something I've planned for that date).

## Architecture

```
GitHub public repo:  dist/carro.js ──fetch──> loader (Scriptable, her iPhone) ──runs──> widget
GitHub secret gist:  data.json, PNGs ─fetch─────────────────────────────────────────────┘
```

- **Widget:** TypeScript in `src/`, bundled by esbuild into `dist/carro.js` (CommonJS, exports `run()`).
- **Loader:** `loader/Carro.js`, installed once in [Scriptable](https://scriptable.app). Fetches the bundle, caches it, runs it. Code and data updates ship with `git push`.
- **Data:** `data.json`, and the images it refers to, in a secret GitHub gist. Its raw URL (without the revision hash, so it serves the latest) is set in the loader on the phone and passed to `run({ dataUrl })`. The URL is the only secret: never commit it. `data.example.json` in the repo shows the format. No server.
- **Scope:** iPhone only.

## Data format

```json
{
  "visits": [
    { "title": "Bologna", "start": "2027-03-12T18:00:00+01:00", "tentative": false },
    { "title": "Easter", "start": "2027-04-01", "tentative": true }
  ],
  "days": [
    { "date": "2027-03-10", "label": "Plan reveal", "text": "Day 1: bring comfortable shoes." },
    { "date": "2027-02-14", "label": "Happy Valentine's", "image": "https://.../drawing.png", "background": "hearts" }
  ],
  "questions": ["What's a small thing that made you happy this week?", "..."],
  "backgrounds": [
    { "image": "flower", "text": "#6b1230", "dim": "#8a3550" },
    { "image": "hearts", "text": "#ffffff", "dim": "#ffe5ec", "cycle": false }
  ]
}
```

- Dates are ISO 8601; times include a timezone offset.
- `tentative: true` → show approximate countdown (e.g. "~3 weeks") instead of exact.

## Daily card

- If `days` has an entry for today's local date, it is shown (`label` defaults to "Today").
- Otherwise the question of the day: `questions[daysSinceEpoch % questions.length]`, cycling in order.
- Entries have `text` or `image`. Images are PNG (widgets cannot render SVG), given as a URL or the name of a file next to `data.json`.

## Backgrounds

- The home-screen widget shows one of `backgrounds` per day, cycling in order (by days since epoch). Without one, or if it fails to load, it uses a plain gradient.
- `image` is a file name without its ending: `flower` loads `flower-small.png` or `flower-medium.png` from the folder of `data.json`. `text` and `dim` are the text colours that suit it.
- `"cycle": false` keeps a background out of the cycle.
- A `days` entry can pick the background for its date, in the cycle or not: `"background": "hearts"`. An entry with only a `date` and `background` keeps the question of the day. A name that is not in `backgrounds` is ignored.
- Draw each one as `flower.svg` with `viewBox="0 0 364 170"`, next to `data.json`. `npm run render` makes both PNGs; small is the right-hand square. Keep the subject at the right and bottom, since text goes at the top left.
- Over a background, the small widget leaves out the daily card.
- Phones cache images by name, so give a changed drawing a new name.

## Widget behaviour

- Counts down to the next visit whose `start` is in the future; past visits are ignored.
- Shows the visit title and today's card.
- Refreshes on iOS's widget schedule; caches the last fetched `data.json` for offline use.
- Sizes: small and medium.

## Repo layout

```
DESIGN.md
data.example.json  # example data (real data lives in a secret gist)
src/               # widget source (TypeScript)
dist/carro.js      # built bundle, committed (the loader fetches it)
preview/           # local browser preview
scripts/render.mjs # renders background SVGs to PNGs
loader/Carro.js    # installed on the phone
```

## Development

- `npm run check` — typecheck (`tsc`, Scriptable types from `@types/scriptable-ios`) and build.
- `npm run preview` — local browser preview (`preview/`), with a catalogue of all drawings at `/catalogue`. It shims only the Scriptable APIs the widget uses; extend `preview/scriptable.js` when using new ones.
- `npm run render [-- folder]` — render the SVGs in `../data` (or `folder`) to PNGs there.
- Commit `dist/carro.js` with every source change.

## Install

1. She installs Scriptable from the App Store.
2. Add `loader/Carro.js` as a script in Scriptable and set `DATA_URL` to the gist's raw URL.
3. Add a Scriptable widget to the home screen and select the script.
