import { COLORS } from "../config";
import { countdown } from "../countdown";
import type { Card, Dated, Visit } from "../types";
import { addStyledText as text, gradient } from "./style";

function addCountdown(stack: ListWidget | WidgetStack, visit: Dated<Visit> | undefined, now: Date, bigSize: number) {
  if (!visit) {
    text(stack, "Neste besøk", Font.boldRoundedSystemFont(bigSize * 0.45));
    text(stack, "kommer snart ♥", Font.mediumRoundedSystemFont(14), COLORS.dim);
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
    text(stack, "i dag", Font.mediumRoundedSystemFont(14), COLORS.dim);
  } else {
    text(stack, c.big, Font.boldRoundedSystemFont(bigSize)).lineLimit = 1;
    text(stack, c.unit, Font.mediumRoundedSystemFont(14), COLORS.dim);
  }
}

function addCard(stack: WidgetStack, card: Card, image: Image | null, size: number) {
  text(stack, card.label, Font.semiboldRoundedSystemFont(11), COLORS.dim).lineLimit = 1;
  stack.addSpacer(4);
  if (image) {
    const i = stack.addImage(image);
    i.imageSize = new Size(size, size);
    i.cornerRadius = 12;
    i.applyFillingContentMode();
  } else if (card.text) {
    text(stack, card.text, Font.mediumRoundedSystemFont(15)).lineLimit = 5;
  }
}

/** Small and medium home-screen widgets (larger sizes use the medium layout). */
export function buildHome(
  family: string,
  visit: Dated<Visit> | undefined,
  card: Card | undefined,
  image: Image | null,
  now: Date,
): ListWidget {
  const w = new ListWidget();
  w.backgroundGradient = gradient();
  w.setPadding(14, 14, 14, 14);

  if (family === "small") {
    addCountdown(w, visit, now, 44);
    if (card?.text) {
      w.addSpacer();
      text(w, card.text, Font.regularRoundedSystemFont(12), COLORS.dim).lineLimit = 3;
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
