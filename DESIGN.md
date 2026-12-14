# Carro — Design

An iPhone home/lock-screen widget that counts down to our next visit and shows messages I send her.

## Architecture

```
data.json (GitHub, raw URL)  ──fetch──>  Scriptable widget (her iPhone)
```

- **Widget:** JavaScript script running in the [Scriptable](https://scriptable.app) iOS app.
- **Data:** a single `data.json` hosted on GitHub. I update it by committing; no server.
- **Scope:** iPhone only.

## Data format

```json
{
  "visits": [
    { "title": "Bologna", "start": "2027-03-12T18:00:00+01:00", "tentative": false },
    { "title": "Easter", "start": "2027-04-01", "tentative": true }
  ],
  "messages": [
    { "showFrom": "2027-02-14", "text": "Happy Valentine's" },
    { "showFrom": "2027-03-01", "image": "https://.../drawing.png" }
  ]
}
```

- Dates are ISO 8601; times include a timezone offset.
- `tentative: true` → show approximate countdown (e.g. "~3 weeks") instead of exact.
- A message is visible from `showFrom`; the latest visible message is shown.
- Images are PNG (widgets cannot render SVG).

## Widget behaviour

- Counts down to the next visit whose `start` is in the future; past visits are ignored.
- Shows the visit title and the current message (text or image).
- Refreshes on iOS's widget schedule; caches the last fetched `data.json` for offline use.
- Sizes: small, medium, and lock screen (accessory).

## Repo layout

```
DESIGN.md
data.json         # live data the widget reads
widget/carro.js   # Scriptable script
assets/           # PNG images referenced by messages
```

## Install

1. She installs Scriptable from the App Store.
2. Add `carro.js` as a script in Scriptable.
3. Add a Scriptable widget to the home/lock screen and select the script.
