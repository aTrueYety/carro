import { todaysCard } from "./calendar";
import { loadData, loadImage, nextVisit } from "./data";
import { nextRefresh } from "./dates";
import { buildAccessory } from "./render/accessory";
import { buildHome } from "./render/home";
import type { Data } from "./types";

export interface Options {
  /** Raw URL of the data file (a secret gist); lives only in the loader on the phone. */
  dataUrl: string;
}

async function build(opts: Options, family: string): Promise<ListWidget> {
  const now = new Date();
  let data: Data;
  try {
    data = await loadData(opts.dataUrl);
  } catch {
    const w = new ListWidget();
    w.addText("Kunne ikke laste data ♥");
    return w;
  }

  const visit = nextVisit(data, now);
  const card = todaysCard(data, now);

  let w: ListWidget;
  if (family.startsWith("accessory")) {
    w = buildAccessory(family, visit, now);
  } else {
    const image = card?.image && family !== "small" ? await loadImage(card.image) : null;
    w = buildHome(family, visit, card, image, now);
  }
  w.refreshAfterDate = nextRefresh(now);
  return w;
}

async function preview(opts: Options) {
  const a = new Alert();
  a.title = "Forhåndsvisning";
  a.addAction("Liten");
  a.addAction("Middels");
  a.addCancelAction("Avbryt");
  const i = await a.presentSheet();
  if (i === 0) await (await build(opts, "small")).presentSmall();
  if (i === 1) await (await build(opts, "medium")).presentMedium();
}

/** Entry point, called by the loader. */
export async function run(opts: Options): Promise<void> {
  if (config.runsInWidget) {
    Script.setWidget(await build(opts, config.widgetFamily ?? "medium"));
  } else {
    await preview(opts);
  }
}
