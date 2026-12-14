export const DAY = 86_400_000;

/** "2027-04-01" → local midnight; full ISO strings keep their offset. */
export function parseDate(s: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Whole calendar days from a to b (DST-safe). */
export function calendarDaysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY);
}

/** Next local midnight or one hour from now, whichever is sooner. */
export function nextRefresh(now: Date): Date {
  const midnight = startOfDay(now).getTime() + DAY;
  return new Date(Math.min(midnight, now.getTime() + 60 * 60 * 1000));
}
