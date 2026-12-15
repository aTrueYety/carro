import { todaysBackground, todaysCard } from "./calendar";
import { loadData, loadImage, nextVisit, resolveUrl } from "./data";
import { nextRefresh } from "./dates";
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
    w.refreshAfterDate = nextRefresh(now);
    return w;
  }

  const visit = nextVisit(data, now);
  const card = todaysCard(data, now);

  const load = async (name: string | undefined) => (name ? loadImage(resolveUrl(name, opts.dataUrl)) : null);
  const background = todaysBackground(data, now);
  const size = family === "small" ? "small" : "medium";
  const [image, backdrop] = await Promise.all([
    load(size === "medium" ? card?.image : undefined),
    load(background && `${background.image}-${size}.png`),
  ]);
  const w = buildHome(family, visit, card, image, backdrop ? { ...background, image: backdrop } : undefined, now);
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
