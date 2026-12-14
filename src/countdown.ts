import { DAY, calendarDaysBetween } from "./dates";
import type { Dated, Visit } from "./types";

export type Countdown =
  | { kind: "count"; big: string; unit: string }
  | { kind: "today" };

const plural = (n: number, word: string) => (n === 1 ? word : `${word}s`);

export function countdown(visit: Dated<Visit>, now: Date): Countdown {
  if (visit.tentative) {
    const d = (visit.date.getTime() - now.getTime()) / DAY;
    if (d < 14) {
      const n = Math.max(1, Math.round(d));
      return { kind: "count", big: `~${n}`, unit: plural(n, "day") };
    }
    if (d < 60) {
      const n = Math.round(d / 7);
      return { kind: "count", big: `~${n}`, unit: plural(n, "week") };
    }
    const n = Math.round(d / 30.4);
    return { kind: "count", big: `~${n}`, unit: plural(n, "month") };
  }
  const days = calendarDaysBetween(now, visit.date);
  if (days >= 1) return { kind: "count", big: String(days), unit: plural(days, "day") };
  return { kind: "today" };
}
