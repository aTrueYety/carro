import { countdown } from "../countdown";
import type { Dated, Visit } from "../types";

/** Lock-screen widgets: accessoryInline, accessoryCircular, accessoryRectangular. */
export function buildAccessory(family: string, visit: Dated<Visit> | undefined, now: Date): ListWidget {
  const w = new ListWidget();
  const c = visit ? countdown(visit, now) : undefined;
  const label = !c ? "snart" : c.kind === "today" ? "i dag" : `${c.big} ${c.unit}`;

  if (family === "accessoryInline") {
    w.addText(visit ? `♥ ${label} · ${visit.title}` : "♥ neste besøk snart");
    return w;
  }

  if (family === "accessoryCircular") {
    const s = w.addStack();
    s.layoutVertically();
    const top = s.addText(c?.kind === "count" ? c.big : "♥");
    top.font = Font.boldRoundedSystemFont(20);
    top.minimumScaleFactor = 0.5;
    top.centerAlignText();
    const bottom = s.addText(!c ? "snart" : c.kind === "today" ? "i dag" : c.unit);
    bottom.font = Font.mediumRoundedSystemFont(10);
    bottom.centerAlignText();
    return w;
  }

  const title = w.addText(visit ? `♥ ${visit.title}` : "♥ Neste besøk");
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
