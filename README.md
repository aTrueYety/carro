# Carro

A [Scriptable](https://scriptable.app) iPhone widget that counts down to the next visit and shows a daily card. Details: [DESIGN.md](DESIGN.md).

- `src/` — widget source (TypeScript), bundled to `dist/carro.js` (committed).
- `loader/Carro.js` — install once in Scriptable; fetches and runs the bundle from GitHub.
- `data.json` — visits, dated cards, and questions; the widget fetches it live.

```sh
npm install
npm run check   # typecheck + build
```

Push to `main` to ship code or data changes.
