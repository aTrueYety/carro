import { todaysCard } from "./calendar";
import { loadData, loadImage, nextVisit } from "./data";
import { nextRefresh } from "./dates";
import { buildAccessory } from "./render/accessory";
import { buildHome } from "./render/home";
import type { Data } from "./types";

async function build(family: string): Promise<ListWidget> {
  const now = new Date();
  let data: Data;
  try {
    data = await loadData();
  } catch {
    const w = new ListWidget();
    w.addText("Couldn't load data ♥");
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

async function preview() {
  const a = new Alert();
  a.title = "Preview";
  a.addAction("Small");
  a.addAction("Medium");
  a.addCancelAction("Cancel");
  const i = await a.presentSheet();
  if (i === 0) await (await build("small")).presentSmall();
  if (i === 1) await (await build("medium")).presentMedium();
}

/** Entry point, called by the loader. */
export async function run(): Promise<void> {
  if (config.runsInWidget) {
    Script.setWidget(await build(config.widgetFamily ?? "medium"));
  } else {
    await preview();
  }
}
