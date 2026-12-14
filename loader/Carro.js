// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: pink; icon-glyph: heart;

// Carro loader: install this once on the phone. It downloads the latest
// widget code from GitHub (caching it for offline use) and runs it.

const CODE_URL = "https://raw.githubusercontent.com/aTrueYety/carro/main/dist/carro.js";

// Raw URL of the secret gist holding data.json, without the revision hash so it
// always serves the latest version:
//   https://gist.githubusercontent.com/<user>/<gist-id>/raw/data.json
// Fill this in on the phone only. Never commit the real URL.
const DATA_URL = "PASTE_SECRET_GIST_RAW_URL_HERE";

const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), "carro");
if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
const cache = fm.joinPath(dir, "carro.js");

let code;
try {
  const req = new Request(CODE_URL);
  req.timeoutInterval = 10;
  code = await req.loadString();
  if (req.response.statusCode !== 200) throw new Error(`HTTP ${req.response.statusCode}`);
  fm.writeString(cache, code);
} catch (e) {
  if (!fm.fileExists(cache)) throw e;
  code = fm.readString(cache);
}

const module = { exports: {} };
new Function("module", "exports", code)(module, module.exports);
await module.exports.run({ dataUrl: DATA_URL });
Script.complete();
