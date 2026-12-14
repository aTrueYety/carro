import { COLORS } from "../config";
import { countdown } from "../countdown";
import type { Dated, Message, Visit } from "../types";
import { addStyledText as text, gradient } from "./style";

function addCountdown(stack: ListWidget | WidgetStack, visit: Dated<Visit> | undefined, now: Date, bigSize: number) {
  if (!visit) {
    text(stack, "Next visit", Font.boldRoundedSystemFont(bigSize * 0.45));
    text(stack, "coming soon ♥", Font.mediumRoundedSystemFont(14), COLORS.dim);
    return;
  }
  const c = countdown(visit, now);
  text(stack, visit.title, Font.semiboldRoundedSystemFont(14), COLORS.dim).lineLimit = 1;
  if (c.kind === "today") {
    const t = stack.addDate(visit.date);
    t.applyTimerStyle();
    t.font = Font.boldRoundedSystemFont(bigSize * 0.6);
    t.textColor = new Color(COLORS.text);
    t.minimumScaleFactor = 0.5;
    text(stack, "today", Font.mediumRoundedSystemFont(14), COLORS.dim);
  } else {
    text(stack, c.big, Font.boldRoundedSystemFont(bigSize)).lineLimit = 1;
    text(stack, c.unit, Font.mediumRoundedSystemFont(14), COLORS.dim);
  }
}

function addMessage(stack: WidgetStack, msg: Message, image: Image | null, size: number) {
  if (image) {
    const i = stack.addImage(image);
    i.imageSize = new Size(size, size);
    i.cornerRadius = 12;
    i.applyFillingContentMode();
  } else if (msg.text) {
    text(stack, msg.text, Font.mediumRoundedSystemFont(15)).lineLimit = 5;
  }
}

/** Small and medium home-screen widgets (larger sizes use the medium layout). */
export function buildHome(
  family: string,
  visit: Dated<Visit> | undefined,
  msg: Dated<Message> | undefined,
  image: Image | null,
  now: Date,
): ListWidget {
  const w = new ListWidget();
  w.backgroundGradient = gradient();
  w.setPadding(14, 14, 14, 14);

  if (family === "small") {
    addCountdown(w, visit, now, 44);
    if (msg?.text) {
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
