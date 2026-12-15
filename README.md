# Carro

A [Scriptable](https://scriptable.app) iPhone widget that counts down to the next visit and shows a daily card. Details: [DESIGN.md](DESIGN.md).

- `src/` — widget source (TypeScript), bundled to `dist/carro.js` (committed).
- `loader/Carro.js` — install once in Scriptable; fetches and runs the bundle from GitHub.
- `data.example.json` — example of the data format. The real `data.json` lives in a secret gist whose URL is set only in the loader on the phone (never commit it).

```sh
npm install
npm run check     # typecheck + build
npm run preview   # render the widget locally at http://localhost:5180
npm run render    # render background SVGs in ../data to PNGs
```

The preview runs the code in `src/` against a browser stand-in for Scriptable, reloads when code or data change, and can simulate any date. It uses `../data/data.json` if it exists, otherwise `data.example.json`; pass another file with `npm run preview -- path/to/data.json`. Fonts and spacing are approximate, so check layout changes on a phone too.

http://localhost:5180/catalogue shows every drawing, whatever its day. Click one to see it large and behind both widget sizes; ← and → step through them, Esc goes back. Drawings missing from `backgrounds` or not yet rendered are marked.

Push to `main` to ship code changes; edit the gist to change data.
