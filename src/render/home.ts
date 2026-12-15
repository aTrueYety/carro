import { COLORS } from "../config";
import { countdown } from "../countdown";
import type { Card, Dated, Visit } from "../types";
import { addStyledText as text, gradient } from "./style";

/** A drawing behind the widget, with the text colours that suit it. */
export interface Backdrop {
  image: Image;
  text?: string;
  dim?: string;
}

interface Palette {
  text: string;
  dim: string;
}

function addCountdown(
  stack: ListWidget | WidgetStack,
  visit: Dated<Visit> | undefined,
  now: Date,
  bigSize: number,
  colors: Palette,
) {
  if (!visit) {
    text(stack, "Neste besøk", Font.boldRoundedSystemFont(bigSize * 0.45), colors.text);
    text(stack, "kommer snart ♥", Font.mediumRoundedSystemFont(14), colors.dim);
    return;
  }
  const c = countdown(visit, now);
  text(stack, visit.title, Font.semiboldRoundedSystemFont(14), colors.dim).lineLimit = 1;
  if (c.kind === "today") {
    const t = stack.addDate(visit.date);
    t.applyTimerStyle();
    t.font = Font.boldRoundedSystemFont(bigSize * 0.6);
    t.textColor = new Color(colors.text);
    t.minimumScaleFactor = 0.5;
    t.lineLimit = 1;
    text(stack, "i dag", Font.mediumRoundedSystemFont(14), colors.dim);
  } else {
    text(stack, c.big, Font.boldRoundedSystemFont(bigSize), colors.text).lineLimit = 1;
    text(stack, c.unit, Font.mediumRoundedSystemFont(14), colors.dim).lineLimit = 1;
  }
}

function addCard(stack: WidgetStack, card: Card, image: Image | null, size: number, colors: Palette) {
  text(stack, card.label, Font.semiboldRoundedSystemFont(11), colors.dim).lineLimit = 1;
  stack.addSpacer(4);
  if (image) {
    const i = stack.addImage(image);
    i.imageSize = new Size(size, size);
    i.cornerRadius = 12;
    i.applyFillingContentMode();
  } else if (card.text) {
    text(stack, card.text, Font.mediumRoundedSystemFont(15), colors.text).lineLimit = 5;
  }
}

/** A column of fixed width, so that text stays clear of the drawing on the right. */
function addColumn(row: WidgetStack, width: number): WidgetStack {
  const column = row.addStack();
  column.layoutVertically();
  column.size = new Size(width, 0);
  return column;
}

/** Text at the top left; drawings keep their subject at the right and bottom. */
function addContentOverDrawing(
  w: ListWidget,
  family: string,
  visit: Dated<Visit> | undefined,
  card: Card | undefined,
  image: Image | null,
  colors: Palette,
  now: Date,
) {
  const row = w.addStack();
  row.topAlignContent();
  const addLeft = (width: number, bigSize: number) => {
    const column = addColumn(row, width);
    // Columns centre narrower content, so push it to the left edge.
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

/** Small and medium home-screen widgets (larger sizes use the medium layout). */
export function buildHome(
  family: string,
  visit: Dated<Visit> | undefined,
  card: Card | undefined,
  image: Image | null,
  backdrop: Backdrop | undefined,
  now: Date,
): ListWidget {
  const w = new ListWidget();
  w.setPadding(14, 14, 14, 14);

  if (backdrop) {
    w.backgroundImage = backdrop.image;
    const colors = { text: backdrop.text ?? COLORS.text, dim: backdrop.dim ?? backdrop.text ?? COLORS.dim };
    addContentOverDrawing(w, family, visit, card, image, colors, now);
    return w;
  }

  // No background, or its image could not be loaded.
  w.backgroundGradient = gradient();
  if (family === "small") {
    addCountdown(w, visit, now, 44, COLORS);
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
