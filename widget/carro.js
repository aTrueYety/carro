// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: pink; icon-glyph: heart;

// Carro — countdown to our next visit, with messages.
// See DESIGN.md for the data format.

const DATA_URL = "https://raw.githubusercontent.com/aTrueYety/carro/main/data.json";

const DAY = 86400000;
const COLORS = { top: "#ff8fa3", bottom: "#c9184a", text: "#ffffff", dim: "#ffe5ec" };

const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), "carro");
if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
const CACHE = fm.joinPath(dir, "data.json");

// ---------- data ----------

async function loadData() {
  try {
    const req = new Request(DATA_URL);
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
  const path = fm.joinPath(dir, url.replace(/[^a-zA-Z0-9.]/g, "_"));
  if (fm.fileExists(path)) return fm.readImage(path);
  try {
    const img = await new Request(url).loadImage();
    fm.writeImage(path, img);
    return img;
  } catch (e) {
    return null;
  }
}

// "2027-04-01" → local midnight; full ISO strings keep their offset.
function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function nextVisit(data, now) {
  return (data.visits || [])
    .map(v => ({ ...v, date: parseDate(v.start) }))
    .filter(v => v.date > now)
    .sort((a, b) => a.date - b.date)[0];
}

function currentMessage(data, now) {
  return (data.messages || [])
    .map(m => ({ ...m, date: parseDate(m.showFrom) }))
    .filter(m => m.date <= now)
    .sort((a, b) => b.date - a.date)[0];
}

// Returns { big, unit, timer } for display.
function countdown(visit, now) {
  const plural = (n, word) => (n === 1 ? word : word + "s");
  if (visit.tentative) {
    const d = (visit.date - now) / DAY;
    if (d < 14) { const n = Math.max(1, Math.round(d)); return { big: `~${n}`, unit: plural(n, "day") }; }
    if (d < 60) { const n = Math.round(d / 7); return { big: `~${n}`, unit: plural(n, "week") }; }
    const n = Math.round(d / 30.4);
    return { big: `~${n}`, unit: plural(n, "month") };
  }
  const days = Math.round((startOfDay(visit.date) - startOfDay(now)) / DAY);
  if (days >= 1) return { big: String(days), unit: plural(days, "day") };
  return { timer: true, unit: "today" };
}

// ---------- rendering ----------

function text(stack, str, font, color = COLORS.text) {
  const t = stack.addText(str);
  t.font = font;
  t.textColor = new Color(color);
  t.minimumScaleFactor = 0.5;
  return t;
}

function addCountdown(stack, visit, now, bigSize) {
  if (!visit) {
    text(stack, "Next visit", Font.boldRoundedSystemFont(bigSize * 0.45));
    text(stack, "coming soon ♥", Font.mediumRoundedSystemFont(14), COLORS.dim);
    return;
  }
  const c = countdown(visit, now);
  text(stack, visit.title, Font.semiboldRoundedSystemFont(14), COLORS.dim).lineLimit = 1;
  if (c.timer) {
    const t = stack.addDate(visit.date);
    t.applyTimerStyle();
    t.font = Font.boldRoundedSystemFont(bigSize * 0.6);
    t.textColor = new Color(COLORS.text);
    t.minimumScaleFactor = 0.5;
  } else {
    text(stack, c.big, Font.boldRoundedSystemFont(bigSize)).lineLimit = 1;
  }
  text(stack, c.unit, Font.mediumRoundedSystemFont(14), COLORS.dim);
}

function addMessage(stack, msg, image, size) {
  if (image) {
    const i = stack.addImage(image);
    i.imageSize = new Size(size, size);
    i.cornerRadius = 12;
    i.applyFillingContentMode();
  } else if (msg && msg.text) {
    const t = text(stack, msg.text, Font.mediumRoundedSystemFont(15));
    t.lineLimit = 5;
  }
}

function buildHome(family, visit, msg, image, now) {
  const w = new ListWidget();
  const g = new LinearGradient();
  g.colors = [new Color(COLORS.top), new Color(COLORS.bottom)];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.setPadding(14, 14, 14, 14);

  if (family === "small") {
    addCountdown(w, visit, now, 44);
    if (msg && msg.text) {
      w.addSpacer();
      text(w, msg.text, Font.regularRoundedSystemFont(12), COLORS.dim).lineLimit = 2;
    }
    return w;
  }

  const row = w.addStack();
  row.centerAlignContent();
  const left = row.addStack();
  left.layoutVertically();
  addCountdown(left, visit, now, 56);
  if (msg) {
    row.addSpacer(12);
    const right = row.addStack();
    right.layoutVertically();
    addMessage(right, msg, image, 120);
  }
  row.addSpacer();
  return w;
}

function buildAccessory(family, visit, now) {
  const w = new ListWidget();
  const c = visit ? countdown(visit, now) : null;
  const label = !c ? "soon" : c.timer ? "today" : `${c.big} ${c.unit}`;

  if (family === "accessoryInline") {
    w.addText(visit ? `♥ ${label} · ${visit.title}` : "♥ next visit soon");
  } else if (family === "accessoryCircular") {
    const s = w.addStack();
    s.layoutVertically();
    const top = s.addText(!c ? "♥" : c.timer ? "♥" : c.big);
    top.font = Font.boldRoundedSystemFont(20);
    top.minimumScaleFactor = 0.5;
    top.centerAlignText();
    const bottom = s.addText(!c ? "soon" : c.unit);
    bottom.font = Font.mediumRoundedSystemFont(10);
    bottom.centerAlignText();
  } else {
    const t1 = w.addText(visit ? `♥ ${visit.title}` : "♥ Next visit");
    t1.font = Font.semiboldRoundedSystemFont(13);
    if (c && c.timer) {
      const d = w.addDate(visit.date);
      d.applyTimerStyle();
      d.font = Font.boldRoundedSystemFont(20);
    } else {
      const t2 = w.addText(label);
      t2.font = Font.boldRoundedSystemFont(20);
    }
  }
  return w;
}

function nextRefresh(now) {
  const midnight = new Date(startOfDay(now).getTime() + DAY);
  return new Date(Math.min(midnight.getTime(), now.getTime() + 60 * 60 * 1000));
}

// ---------- main ----------

async function build(family) {
  const now = new Date();
  let data;
  try {
    data = await loadData();
  } catch (e) {
    const w = new ListWidget();
    w.addText("Couldn't load data ♥");
    return w;
  }
  const visit = nextVisit(data, now);
  const msg = currentMessage(data, now);

  let w;
  if (family.startsWith("accessory")) {
    w = buildAccessory(family, visit, now);
  } else {
    const image = msg && msg.image && family !== "small" ? await loadImage(msg.image) : null;
    w = buildHome(family, visit, msg, image, now);
  }
  w.refreshAfterDate = nextRefresh(now);
  return w;
}

if (config.runsInWidget) {
  Script.setWidget(await build(config.widgetFamily));
} else {
  const a = new Alert();
  a.title = "Preview";
  a.addAction("Small");
  a.addAction("Medium");
  a.addCancelAction("Cancel");
  const i = await a.presentSheet();
  if (i === 0) await (await build("small")).presentSmall();
  if (i === 1) await (await build("medium")).presentMedium();
}
Script.complete();
