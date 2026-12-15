// Browser stand-in for the parts of the Scriptable API the widget uses, plus an
// approximation of SwiftUI's layout. Using a new Scriptable class or method in
// src/ means adding it here too.

class Color {
  constructor(hex, alpha = 1) {
    this.css = hex + Math.round(alpha * 255).toString(16).padStart(2, "0");
  }
}
class Size {
  constructor(width, height) { Object.assign(this, { width, height }); }
}
class LinearGradient {
  colors = [];
  locations = [];
  get css() {
    return `linear-gradient(${this.colors.map((c, i) => `${c.css} ${this.locations[i] * 100}%`).join(", ")})`;
  }
}

const Font = {};
const WEIGHTS = { regular: 400, medium: 500, semibold: 600, bold: 700 };
for (const [name, weight] of Object.entries(WEIGHTS)) {
  Font[`${name}RoundedSystemFont`] = size => ({ size, weight, rounded: true });
  Font[`${name}SystemFont`] = size => ({ size, weight, rounded: false });
}

class Text {
  font = { size: 16, weight: 400, rounded: false };
  textColor = new Color("#ffffff");
  lineLimit = 0;
  minimumScaleFactor = 1;
  align = "left";
  constructor(text) { this.text = text; }
  leftAlignText() { this.align = "left"; }
  centerAlignText() { this.align = "center"; }
  rightAlignText() { this.align = "right"; }
}
class DateText extends Text {
  constructor(date) {
    super(date.toLocaleDateString("nb-NO", { dateStyle: "long" }));
    this.date = date;
  }
  applyTimerStyle() { this.timer = true; }
}
class ImageNode {
  imageSize = null;
  cornerRadius = 0;
  fit = "contain";
  constructor(image) { this.image = image; }
  applyFittingContentMode() { this.fit = "contain"; }
  applyFillingContentMode() { this.fit = "cover"; }
}
class Spacer {
  constructor(length) { this.length = length ?? null; }
}

class Stack {
  children = [];
  padding = [0, 0, 0, 0];
  spacing = 0;
  size = new Size(0, 0); // 0 = automatic
  vertical = false;
  centered = false;
  add(node) { this.children.push(node); return node; }
  addText(s) { return this.add(new Text(s)); }
  addDate(d) { return this.add(new DateText(d)); }
  addImage(i) { return this.add(new ImageNode(i)); }
  addSpacer(n) { return this.add(new Spacer(n)); }
  addStack() { return this.add(new Stack()); }
  setPadding(...p) { this.padding = p; }
  layoutVertically() { this.vertical = true; }
  layoutHorizontally() { this.vertical = false; }
  topAlignContent() { this.centered = false; }
  centerAlignContent() { this.centered = true; }
}
class ListWidget extends Stack {
  vertical = true;
  isRoot = true;
}

/**
 * Evaluates the bundle as the loader would, at a simulated time, and returns its widget.
 * `data` replaces the contents of the data file.
 */
export async function renderWidget(code, family, now, data) {
  let widget;
  const files = new Map();
  const fm = {
    documentsDirectory: () => "",
    joinPath: (a, b) => `${a}/${b}`,
    fileExists: p => files.has(p),
    createDirectory: p => files.set(p, null),
    readString: p => files.get(p),
    writeString: (p, s) => files.set(p, s),
    readImage: p => files.get(p),
    writeImage: (p, i) => files.set(p, i),
  };
  class Request {
    constructor(url) { this.url = url; }
    async loadJSON() {
      if (data) {
        this.response = { statusCode: 200 };
        return data;
      }
      const res = await fetch(this.url);
      this.response = { statusCode: res.status };
      return res.json();
    }
    async loadImage() {
      const img = new Image();
      img.src = this.url;
      await img.decode();
      return { src: img.src, size: new Size(img.naturalWidth, img.naturalHeight) };
    }
  }
  class SimulatedDate extends Date {
    constructor(...args) {
      if (args.length) super(...args);
      else super(now);
    }
    static now() { return now.getTime(); }
  }
  const globals = {
    Color, Size, LinearGradient, Font, ListWidget, Request,
    Date: SimulatedDate,
    FileManager: { local: () => fm },
    Script: { setWidget: w => { widget = w; }, complete() {} },
    config: { runsInWidget: true, widgetFamily: family },
  };
  const module = { exports: {} };
  new Function("module", "exports", ...Object.keys(globals), code)(
    module, module.exports, ...Object.values(globals),
  );
  await module.exports.run({ dataUrl: "/data.json" });
  return widget;
}

// --- Layout ---

const LINE_HEIGHT = 1.2;

function timerText(date, now) {
  const s = Math.floor(Math.abs(date - now) / 1000);
  const pad = n => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const m = Math.floor(s / 60) % 60;
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

function setFontSize(node, scale) {
  node.el.style.fontSize = `${node.font.size * scale}px`;
}

function createElements(node, now) {
  const el = (node.el = document.createElement("div"));
  if (node instanceof Text) {
    el.className = "w-text";
    el.textContent = node.timer ? timerText(node.date, now) : node.text;
    if (node.timer) {
      const started = Date.now();
      const id = setInterval(() => {
        if (!el.isConnected) return clearInterval(id);
        el.textContent = timerText(node.date, now.getTime() + Date.now() - started);
      }, 1000);
    }
    Object.assign(el.style, {
      color: node.textColor.css,
      fontWeight: node.font.weight,
      textAlign: node.align,
      lineHeight: LINE_HEIGHT,
    });
    if (node.font.rounded) el.classList.add("w-rounded");
  } else if (node instanceof ImageNode) {
    const { width, height } = node.imageSize ?? node.image.size;
    Object.assign(el.style, {
      width: `${width}px`,
      height: `${height}px`,
      flex: "none",
      borderRadius: `${node.cornerRadius}px`,
      background: `url("${node.image.src}") center / ${node.fit} no-repeat`,
    });
  } else if (node instanceof Spacer) {
    el.style.flex = node.length === null ? "1 1 0" : `0 0 ${node.length}px`;
  } else {
    el.className = "w-stack";
    Object.assign(el.style, {
      flexDirection: node.vertical ? "column" : "row",
      alignItems: node.centered ? "center" : "flex-start",
      gap: `${node.spacing}px`,
      padding: node.padding.map(p => `${p}px`).join(" "),
    });
    for (const child of node.children) el.append(createElements(child, now));
  }
  return el;
}

/** Width the node would take with unlimited room. */
function naturalWidth(node, scale) {
  if (node instanceof Text) {
    setFontSize(node, Math.max(scale, node.minimumScaleFactor));
    Object.assign(node.el.style, { width: "max-content", whiteSpace: "nowrap" });
    const { width } = node.el.getBoundingClientRect();
    node.el.style.whiteSpace = "";
    return Math.ceil(width);
  }
  if (node instanceof Spacer) return node.length ?? 0;
  if (node instanceof ImageNode) return (node.imageSize ?? node.image.size).width;
  if (node.size.width > 0) return node.size.width;
  const widths = node.children.map(c => (node.vertical && c instanceof Spacer ? 0 : naturalWidth(c, scale)));
  const content = node.vertical
    ? Math.max(0, ...widths)
    : widths.reduce((a, b) => a + b, 0) + node.spacing * Math.max(0, widths.length - 1);
  return content + node.padding[1] + node.padding[3];
}

/** Wraps text at `width`, shrinking it towards minimumScaleFactor to honour lineLimit. */
function fitText(node, width, maxScale, stretch) {
  const { el, lineLimit, minimumScaleFactor: min } = node;
  el.style.width = `${stretch ? width : Math.min(width, naturalWidth(node, maxScale))}px`;
  let scale = Math.max(maxScale, min);
  setFontSize(node, scale);
  if (lineLimit <= 0) return;
  el.style.webkitLineClamp = "none";
  const lines = () => Math.round(el.offsetHeight / (node.font.size * scale * LINE_HEIGHT));
  while (lines() > lineLimit && scale > min) {
    scale = Math.max(min, scale - 0.05);
    setFontSize(node, scale);
  }
  el.style.webkitLineClamp = lineLimit;
}

function layout(node, width, scale) {
  if (node instanceof Text) return fitText(node, width, scale, false);
  if (!(node instanceof Stack)) return;
  let room = width - node.padding[1] - node.padding[3];
  node.el.style.width = `${width}px`;
  if (node.vertical) {
    for (const c of node.children) {
      if (c instanceof Text) fitText(c, room, scale, node.isRoot);
      else layout(c, c instanceof Stack ? Math.min(room, stackWidth(c, scale)) : room, scale);
    }
    return;
  }
  // Like an HStack: the least demanding children choose first, each offered an
  // equal share of what is left; flexible spacers take the remainder.
  room -= node.spacing * Math.max(0, node.children.length - 1);
  const rest = [];
  for (const c of node.children) {
    if (c instanceof Spacer) room -= c.length ?? 0;
    else rest.push([c, stackWidth(c, scale)]);
  }
  rest.sort((a, b) => a[1] - b[1]);
  rest.forEach(([c, natural], i) => {
    const w = Math.min(natural, room / (rest.length - i));
    layout(c, w, scale);
    room -= w;
  });
}

/** A horizontal stack with a flexible spacer fills the width it is offered. */
function stackWidth(node, scale) {
  const fills = node instanceof Stack && !node.vertical && node.size.width <= 0 &&
    node.children.some(c => c instanceof Spacer && c.length === null);
  return fills ? Infinity : naturalWidth(node, scale);
}

/** Draws a widget into `host`, which must already be in the document and sized. */
export function mount(widget, host, now) {
  const el = createElements(widget, now);
  el.classList.add("w-root");
  host.style.background = widget.backgroundImage
    ? `url("${widget.backgroundImage.src}") center / cover no-repeat`
    : widget.backgroundGradient?.css ?? "";
  host.replaceChildren(el);
  // Too tall: shrink whatever is allowed to shrink until it fits.
  for (let scale = 1; scale >= 0.5; scale -= 0.05) {
    layout(widget, host.clientWidth, scale);
    if (el.scrollHeight <= host.clientHeight) break;
  }
}
