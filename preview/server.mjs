// Local widget preview: `npm run preview [-- path/to/data.json]`.
// Bundles src/ in memory on every render, so it never touches dist/.
import { existsSync, readFileSync, readdirSync, watch } from "node:fs";
import { createServer } from "node:http";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here);
const PORT = Number(process.env.PORT ?? 5180);

// The real data sits next to this repo in the workspace; fall back to the example.
const dataFile = process.argv[2]
  ? resolve(process.argv[2])
  : [join(root, "../data/data.json"), join(root, "data.example.json")].find(f => existsSync(f));

async function bundle() {
  const out = await build({
    entryPoints: [join(root, "src/main.ts")],
    bundle: true,
    format: "cjs",
    target: "es2020",
    write: false,
    logLevel: "silent",
  });
  return out.outputFiles[0].text;
}

/** Names of the drawings next to the data file, each with the files it has. */
function drawings() {
  const found = {};
  for (const file of readdirSync(dirname(dataFile))) {
    const [, name, kind] = file.match(/^([\w-]+?)(\.svg|-small\.png|-medium\.png)$/) ?? [];
    if (name) (found[name] ??= []).push(kind);
  }
  return JSON.stringify(found);
}

const IMAGES = { ".png": "image/png", ".svg": "image/svg+xml" };
const HTML = "text/html; charset=utf-8";
const JS = "text/javascript; charset=utf-8";
const routes = {
  "/": [HTML, () => readFileSync(join(here, "index.html"))],
  "/catalogue": [HTML, () => readFileSync(join(here, "catalogue.html"))],
  "/style.css": ["text/css; charset=utf-8", () => readFileSync(join(here, "style.css"))],
  "/common.js": [JS, () => readFileSync(join(here, "common.js"))],
  "/scriptable.js": [JS, () => readFileSync(join(here, "scriptable.js"))],
  "/carro.js": [JS, bundle],
  "/data.json": ["application/json; charset=utf-8", () => readFileSync(dataFile)],
  "/drawings.json": ["application/json; charset=utf-8", drawings],
  "/source": ["text/plain; charset=utf-8", () => basename(dataFile)],
};

const listeners = new Set();
let timer;
/** Reloads open pages once changes pause; `npm run render` writes files a fraction of a second apart. */
function changed() {
  clearTimeout(timer);
  timer = setTimeout(() => listeners.forEach(res => res.write("data: reload\n\n")), 500);
}
watch(join(root, "src"), { recursive: true }, changed);
watch(here, changed);
// Watch the folder, since editors may replace the file rather than write to it.
watch(dirname(dataFile), (_, name) => (name === basename(dataFile) || extname(name ?? "") in IMAGES) && changed());

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (pathname === "/events") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
    res.write("\n");
    listeners.add(res);
    req.on("close", () => listeners.delete(res));
    return;
  }
  // Images next to the data file, as in the gist.
  const image = /^\/[\w-]+\.(png|svg)$/.test(pathname) && join(dirname(dataFile), pathname);
  const route = image && existsSync(image) ? [IMAGES[extname(image)], () => readFileSync(image)] : routes[pathname];
  if (!route) return res.writeHead(404).end();
  try {
    const body = await route[1]();
    res.writeHead(200, { "Content-Type": route[0], "Cache-Control": "no-store" }).end(body);
  } catch (e) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end(e.message);
  }
});

// Localhost only: the data is private.
server.listen(PORT, "127.0.0.1", () => {
  console.log(`Carro preview: http://localhost:${PORT}\nData: ${dataFile}`);
});
