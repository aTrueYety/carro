import { parseDate } from "./dates";
import { fm, path } from "./storage";
import type { Data, Dated, Visit } from "./types";

const CACHE = path("data.json");

/** Fetches the data file, falling back to the last cached copy when offline. */
export async function loadData(dataUrl: string): Promise<Data> {
  try {
    const req = new Request(dataUrl);
    req.timeoutInterval = 10;
    const data = (await req.loadJSON()) as Data;
    if (req.response.statusCode !== 200) throw new Error(`HTTP ${req.response.statusCode}`);
    fm.writeString(CACHE, JSON.stringify(data));
    return data;
  } catch (e) {
    if (fm.fileExists(CACHE)) return JSON.parse(fm.readString(CACHE)) as Data;
    throw e;
  }
}

/** Loads an image, caching it on disk by URL. */
export async function loadImage(url: string): Promise<Image | null> {
  const file = path(url);
  if (fm.fileExists(file)) return fm.readImage(file);
  try {
    const req = new Request(url);
    req.timeoutInterval = 10;
    const img = await req.loadImage();
    fm.writeImage(file, img);
    return img;
  } catch {
    return null;
  }
}

/** Turns the name of a file next to the data file into its URL; full URLs are kept. */
export function resolveUrl(name: string, dataUrl: string): string {
  return /^https?:/.test(name) ? name : dataUrl.replace(/[^/]*$/, "") + name;
}

export function nextVisit(data: Data, now: Date): Dated<Visit> | undefined {
  return (data.visits ?? [])
    .map(v => ({ ...v, date: parseDate(v.start) }))
    .filter(v => v.date > now)
    .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
}
