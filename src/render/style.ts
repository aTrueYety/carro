import { COLORS } from "../config";

export function addStyledText(
  stack: ListWidget | WidgetStack,
  str: string,
  font: Font,
  color: string = COLORS.text,
): WidgetText {
  const t = stack.addText(str);
  t.font = font;
  t.textColor = new Color(color);
  t.minimumScaleFactor = 0.5;
  return t;
}

export function gradient(): LinearGradient {
  const g = new LinearGradient();
  g.colors = [new Color(COLORS.top), new Color(COLORS.bottom)];
  g.locations = [0, 1];
  return g;
}
