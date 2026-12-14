import { DATA_URL } from "./config";
import { parseDate } from "./dates";
import { fm, path } from "./storage";
import type { Data, Dated, Message, Visit } from "./types";

const CACHE = path("data.json");

/** Fetches data.json, falling back to the last cached copy when offline. */
export async function loadData(): Promise<Data> {
  try {
    const req = new Request(DATA_URL);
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
    const img = await new Request(url).loadImage();
    fm.writeImage(file, img);
    return img;
  } catch {
    return null;
  }
}

export function nextVisit(data: Data, now: Date): Dated<Visit> | undefined {
  return (data.visits ?? [])
    .map(v => ({ ...v, date: parseDate(v.start) }))
    .filter(v => v.date > now)
    .sort((a, b) => a.date.getTime() - b.date.getTime())[0];
}

export function currentMessage(data: Data, now: Date): Dated<Message> | undefined {
  return (data.messages ?? [])
    .map(m => ({ ...m, date: parseDate(m.showFrom) }))
    .filter(m => m.date <= now)
    .sort((a, b) => b.date.getTime() - a.date.getTime())[0];
}
