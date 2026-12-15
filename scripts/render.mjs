// Renders scene drawings to the PNGs the widget loads: `npm run render [-- folder]`.
// Each `name.svg` (viewBox "0 0 364 170") becomes `name-medium.png` and
// `name-small.png`; small is the right-hand square of the drawing.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const SCALE = 3; // iPhone screens are up to 3x
const VIEW_BOX = 'viewBox="0 0 364 170"';
const CROPS = { medium: [0, 364], small: [194, 170] }; // x, width

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dir = resolve(process.argv[2] ?? join(root, "../data"));
const files = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith(".svg")) : [];
if (files.length === 0) {
  console.error(`No .svg files in ${dir}`);
  process.exit(1);
}

for (const file of files) {
  const svg = readFileSync(join(dir, file), "utf8");
  if (!svg.includes(VIEW_BOX)) throw new Error(`${file}: expected ${VIEW_BOX}`);
  for (const [size, [x, width]] of Object.entries(CROPS)) {
    const cropped = svg.replace(VIEW_BOX, `viewBox="${x} 0 ${width} 170" width="${width}" height="170"`);
    const png = new Resvg(cropped, { fitTo: { mode: "width", value: width * SCALE } }).render().asPng();
    const out = file.replace(/\.svg$/, `-${size}.png`);
    const path = join(dir, out);
    // Leave unchanged files alone, so the preview does not reload for them.
    if (existsSync(path) && readFileSync(path).equals(png)) continue;
    writeFileSync(path, png);
    console.log(`${out}  ${Math.round(png.length / 1024)} kB`);
  }
}
