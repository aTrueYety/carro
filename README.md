# Carro

A [Scriptable](https://scriptable.app) iPhone widget that counts down to the next visit and shows a daily card. Details: [DESIGN.md](DESIGN.md).

- `src/` — widget source (TypeScript), bundled to `dist/carro.js` (committed).
- `loader/Carro.js` — install once in Scriptable; fetches and runs the bundle from GitHub.
- `data.example.json` — example of the data format. The real `data.json` lives in a secret gist whose URL is set only in the loader on the phone (never commit it).

```sh
npm install
npm run check   # typecheck + build
```

Push to `main` to ship code changes; edit the gist to change data.
