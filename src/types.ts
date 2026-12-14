export interface Visit {
  title: string;
  /** ISO 8601; date-only means local midnight. */
  start: string;
  tentative?: boolean;
}

/** Content for one specific day, e.g. a visit plan reveal. */
export interface DayEntry {
  /** "YYYY-MM-DD", local date. */
  date: string;
  /** Small heading, e.g. "Plan reveal". */
  label?: string;
  text?: string;
  /** PNG URL. */
  image?: string;
}

/** What the widget shows today: a dated entry or the question of the day. */
export interface Card {
  label: string;
  text?: string;
  image?: string;
}

export interface Data {
  visits?: Visit[];
  days?: DayEntry[];
  /** Fallback pool; one per day, cycling in order. */
  questions?: string[];
}

export type Dated<T> = T & { date: Date };
