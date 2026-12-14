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
function todaysCard(data, now) {
  const key = dayKey(now);
  const entry = (data.days ?? []).find((d) => d.date === key);
  if (entry) return { label: entry.label ?? "I dag", text: entry.text, image: entry.image };
  const questions = data.questions ?? [];
  if (questions.length === 0) return void 0;
  return { label: "Dagens sp\xF8rsm\xE5l", text: questions[dayNumber(now) % questions.length] };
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
    const img = await new Request(url).loadImage();
    fm.writeImage(file, img);
    return img;
  } catch {
    return null;
  }
}
function nextVisit(data, now) {
  return (data.visits ?? []).map((v) => ({ ...v, date: parseDate(v.start) })).filter((v) => v.date > now).sort((a, b) => a.date.getTime() - b.date.getTime())[0];
}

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

// src/render/accessory.ts
function buildAccessory(family, visit, now) {
  const w = new ListWidget();
  const c = visit ? countdown(visit, now) : void 0;
  const label = !c ? "snart" : c.kind === "today" ? "i dag" : `${c.big} ${c.unit}`;
  if (family === "accessoryInline") {
    w.addText(visit ? `\u2665 ${label} \xB7 ${visit.title}` : "\u2665 neste bes\xF8k snart");
    return w;
  }
  if (family === "accessoryCircular") {
    const s = w.addStack();
    s.layoutVertically();
    const top = s.addText(c?.kind === "count" ? c.big : "\u2665");
    top.font = Font.boldRoundedSystemFont(20);
    top.minimumScaleFactor = 0.5;
    top.centerAlignText();
    const bottom = s.addText(!c ? "snart" : c.kind === "today" ? "i dag" : c.unit);
    bottom.font = Font.mediumRoundedSystemFont(10);
    bottom.centerAlignText();
    return w;
  }
  const title = w.addText(visit ? `\u2665 ${visit.title}` : "\u2665 Neste bes\xF8k");
  title.font = Font.semiboldRoundedSystemFont(13);
  if (visit && c?.kind === "today") {
    const d = w.addDate(visit.date);
    d.applyTimerStyle();
    d.font = Font.boldRoundedSystemFont(20);
  } else {
    w.addText(label).font = Font.boldRoundedSystemFont(20);
  }
  return w;
}

// src/config.ts
var COLORS = {
  top: "#ff8fa3",
  bottom: "#c9184a",
  text: "#ffffff",
  dim: "#ffe5ec"
};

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
function addCountdown(stack, visit, now, bigSize) {
  if (!visit) {
    addStyledText(stack, "Neste bes\xF8k", Font.boldRoundedSystemFont(bigSize * 0.45));
    addStyledText(stack, "kommer snart \u2665", Font.mediumRoundedSystemFont(14), COLORS.dim);
    return;
  }
  const c = countdown(visit, now);
  addStyledText(stack, visit.title, Font.semiboldRoundedSystemFont(14), COLORS.dim).lineLimit = 1;
  if (c.kind === "today") {
    const t = stack.addDate(visit.date);
    t.applyTimerStyle();
    t.font = Font.boldRoundedSystemFont(bigSize * 0.6);
    t.textColor = new Color(COLORS.text);
    t.minimumScaleFactor = 0.5;
    addStyledText(stack, "i dag", Font.mediumRoundedSystemFont(14), COLORS.dim);
  } else {
    addStyledText(stack, c.big, Font.boldRoundedSystemFont(bigSize)).lineLimit = 1;
    addStyledText(stack, c.unit, Font.mediumRoundedSystemFont(14), COLORS.dim);
  }
}
function addCard(stack, card, image, size) {
  addStyledText(stack, card.label, Font.semiboldRoundedSystemFont(11), COLORS.dim).lineLimit = 1;
  stack.addSpacer(4);
  if (image) {
    const i = stack.addImage(image);
    i.imageSize = new Size(size, size);
    i.cornerRadius = 12;
    i.applyFillingContentMode();
  } else if (card.text) {
    addStyledText(stack, card.text, Font.mediumRoundedSystemFont(15)).lineLimit = 5;
  }
}
function buildHome(family, visit, card, image, now) {
  const w = new ListWidget();
  w.backgroundGradient = gradient();
  w.setPadding(14, 14, 14, 14);
  if (family === "small") {
    addCountdown(w, visit, now, 44);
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
  addCountdown(left, visit, now, 56);
  if (card) {
    row.addSpacer(12);
    const right = row.addStack();
    right.layoutVertically();
    addCard(right, card, image, 100);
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
    return w2;
  }
  const visit = nextVisit(data, now);
  const card = todaysCard(data, now);
  let w;
  if (family.startsWith("accessory")) {
    w = buildAccessory(family, visit, now);
  } else {
    const image = card?.image && family !== "small" ? await loadImage(card.image) : null;
    w = buildHome(family, visit, card, image, now);
  }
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
