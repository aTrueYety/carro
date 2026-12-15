"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  run: () => run
});
module.exports = __toCommonJS(main_exports);

// src/dates.ts
var DAY = 864e5;
function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
}
function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function calendarDaysBetween(a, b) {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY);
}
function nextRefresh(now) {
  const midnight = startOfDay(now).getTime() + DAY;
  return new Date(Math.min(midnight, now.getTime() + 60 * 60 * 1e3));
}
function dayKey(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function dayNumber(d) {
  return calendarDaysBetween(new Date(1970, 0, 1), d);
}

// src/calendar.ts
function todaysEntry(data, now) {
  const key = dayKey(now);
  return (data.days ?? []).find((d) => d.date === key);
}
function todaysCard(data, now) {
  const entry = todaysEntry(data, now);
  if (entry && (entry.label || entry.text || entry.image)) {
    return { label: entry.label ?? "I dag", text: entry.text, image: entry.image };
  }
  const questions = data.questions ?? [];
  if (questions.length === 0) return void 0;
  return { label: "Dagens sp\xF8rsm\xE5l", text: questions[dayNumber(now) % questions.length] };
}
function todaysBackground(data, now) {
  const backgrounds = data.backgrounds ?? [];
  const wanted = todaysEntry(data, now)?.background;
  const chosen = wanted && backgrounds.find((b) => b.image === wanted);
  if (chosen) return chosen;
  const cycle = backgrounds.filter((b) => b.cycle !== false);
  return cycle[dayNumber(now) % cycle.length];
}

// src/storage.ts
var fm = FileManager.local();
var dir = fm.joinPath(fm.documentsDirectory(), "carro");
if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
function path(name) {
  return fm.joinPath(dir, name.replace(/[^a-zA-Z0-9.]/g, "_"));
}

// src/data.ts
var CACHE = path("data.json");
async function loadData(dataUrl) {
  try {
    const req = new Request(dataUrl);
    req.timeoutInterval = 10;
    const data = await req.loadJSON();
    if (req.response.statusCode !== 200) throw new Error(`HTTP ${req.response.statusCode}`);
    fm.writeString(CACHE, JSON.stringify(data));
    return data;
  } catch (e) {
    if (fm.fileExists(CACHE)) return JSON.parse(fm.readString(CACHE));
    throw e;
  }
}
async function loadImage(url) {
  const file = path(url);
  if (fm.fileExists(file)) return fm.readImage(file);
  try {
    const req = new Request(url);
    req.timeoutInterval = 10;
    const img = await req.loadImage();
    fm.writeImage(file, img);
    return img;
  } catch {
    return null;
  }
}
function resolveUrl(name, dataUrl) {
  return /^https?:/.test(name) ? name : dataUrl.replace(/[^/]*$/, "") + name;
}
function nextVisit(data, now) {
  return (data.visits ?? []).map((v) => ({ ...v, date: parseDate(v.start) })).filter((v) => v.date > now).sort((a, b) => a.date.getTime() - b.date.getTime())[0];
}

// src/config.ts
var COLORS = {
  top: "#ff8fa3",
  bottom: "#c9184a",
  text: "#ffffff",
  dim: "#ffe5ec"
};

// src/countdown.ts
var plural = (n, one, many) => n === 1 ? one : many;
function countdown(visit, now) {
  if (visit.tentative) {
    const d = (visit.date.getTime() - now.getTime()) / DAY;
    if (d < 14) {
      const n2 = Math.max(1, Math.round(d));
      return { kind: "count", big: `~${n2}`, unit: plural(n2, "dag", "dager") };
    }
    if (d < 60) {
      const n2 = Math.round(d / 7);
      return { kind: "count", big: `~${n2}`, unit: plural(n2, "uke", "uker") };
    }
    const n = Math.round(d / 30.4);
    return { kind: "count", big: `~${n}`, unit: plural(n, "m\xE5ned", "m\xE5neder") };
  }
  const days = calendarDaysBetween(now, visit.date);
  if (days >= 1) return { kind: "count", big: String(days), unit: plural(days, "dag", "dager") };
  return { kind: "today" };
}

// src/render/style.ts
function addStyledText(stack, str, font, color = COLORS.text) {
  const t = stack.addText(str);
  t.font = font;
  t.textColor = new Color(color);
  t.minimumScaleFactor = 0.5;
  return t;
}
function gradient() {
  const g = new LinearGradient();
  g.colors = [new Color(COLORS.top), new Color(COLORS.bottom)];
  g.locations = [0, 1];
  return g;
}

// src/render/home.ts
function addCountdown(stack, visit, now, bigSize, colors) {
  if (!visit) {
    addStyledText(stack, "Neste bes\xF8k", Font.boldRoundedSystemFont(bigSize * 0.45), colors.text);
    addStyledText(stack, "kommer snart \u2665", Font.mediumRoundedSystemFont(14), colors.dim);
    return;
  }
  const c = countdown(visit, now);
  addStyledText(stack, visit.title, Font.semiboldRoundedSystemFont(14), colors.dim).lineLimit = 1;
  if (c.kind === "today") {
    const t = stack.addDate(visit.date);
    t.applyTimerStyle();
    t.font = Font.boldRoundedSystemFont(bigSize * 0.6);
    t.textColor = new Color(colors.text);
    t.minimumScaleFactor = 0.5;
    t.lineLimit = 1;
    addStyledText(stack, "i dag", Font.mediumRoundedSystemFont(14), colors.dim);
  } else {
    addStyledText(stack, c.big, Font.boldRoundedSystemFont(bigSize), colors.text).lineLimit = 1;
    addStyledText(stack, c.unit, Font.mediumRoundedSystemFont(14), colors.dim).lineLimit = 1;
  }
}
function addCard(stack, card, image, size, colors) {
  addStyledText(stack, card.label, Font.semiboldRoundedSystemFont(11), colors.dim).lineLimit = 1;
  stack.addSpacer(4);
  if (image) {
    const i = stack.addImage(image);
    i.imageSize = new Size(size, size);
    i.cornerRadius = 12;
    i.applyFillingContentMode();
  } else if (card.text) {
    addStyledText(stack, card.text, Font.mediumRoundedSystemFont(15), colors.text).lineLimit = 5;
  }
}
function addColumn(row, width) {
  const column = row.addStack();
  column.layoutVertically();
  column.size = new Size(width, 0);
  return column;
}
function addContentOverDrawing(w, family, visit, card, image, colors, now) {
  const row = w.addStack();
  row.topAlignContent();
  const addLeft = (width, bigSize) => {
    const column = addColumn(row, width);
    const line = column.addStack();
    const inner = line.addStack();
    inner.layoutVertically();
    addCountdown(inner, visit, now, bigSize, colors);
    line.addSpacer();
  };
  if (family === "small") {
    addLeft(84, 44);
  } else {
    addLeft(96, 54);
    if (card) {
      row.addSpacer(12);
      const line = addColumn(row, 154).addStack();
      const inner = line.addStack();
      inner.layoutVertically();
      addCard(inner, card, image, 100, colors);
      line.addSpacer();
    }
  }
  row.addSpacer();
  w.addSpacer();
}
function buildHome(family, visit, card, image, backdrop, now) {
  const w = new ListWidget();
  w.setPadding(14, 14, 14, 14);
  if (backdrop) {
    w.backgroundImage = backdrop.image;
    const colors = { text: backdrop.text ?? COLORS.text, dim: backdrop.dim ?? backdrop.text ?? COLORS.dim };
    addContentOverDrawing(w, family, visit, card, image, colors, now);
    return w;
  }
  w.backgroundGradient = gradient();
  if (family === "small") {
    addCountdown(w, visit, now, 44, COLORS);
    if (card?.text) {
      w.addSpacer();
      addStyledText(w, card.text, Font.regularRoundedSystemFont(12), COLORS.dim).lineLimit = 3;
    }
    return w;
  }
  const row = w.addStack();
  row.centerAlignContent();
  const left = row.addStack();
  left.layoutVertically();
  addCountdown(left, visit, now, 56, COLORS);
  if (card) {
    row.addSpacer(12);
    const right = row.addStack();
    right.layoutVertically();
    addCard(right, card, image, 100, COLORS);
  }
  row.addSpacer();
  return w;
}

// src/main.ts
async function build(opts, family) {
  const now = /* @__PURE__ */ new Date();
  let data;
  try {
    data = await loadData(opts.dataUrl);
  } catch {
    const w2 = new ListWidget();
    w2.addText("Kunne ikke laste data \u2665");
    w2.refreshAfterDate = nextRefresh(now);
    return w2;
  }
  const visit = nextVisit(data, now);
  const card = todaysCard(data, now);
  const load = async (name) => name ? loadImage(resolveUrl(name, opts.dataUrl)) : null;
  const background = todaysBackground(data, now);
  const size = family === "small" ? "small" : "medium";
  const [image, backdrop] = await Promise.all([
    load(size === "medium" ? card?.image : void 0),
    load(background && `${background.image}-${size}.png`)
  ]);
  const w = buildHome(family, visit, card, image, backdrop ? { ...background, image: backdrop } : void 0, now);
  w.refreshAfterDate = nextRefresh(now);
  return w;
}
async function preview(opts) {
  const a = new Alert();
  a.title = "Forh\xE5ndsvisning";
  a.addAction("Liten");
  a.addAction("Middels");
  a.addCancelAction("Avbryt");
  const i = await a.presentSheet();
  if (i === 0) await (await build(opts, "small")).presentSmall();
  if (i === 1) await (await build(opts, "medium")).presentMedium();
}
async function run(opts) {
  if (config.runsInWidget) {
    Script.setWidget(await build(opts, config.widgetFamily ?? "medium"));
  } else {
    await preview(opts);
  }
}
