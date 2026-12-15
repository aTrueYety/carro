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
  /** Small heading, e.g. "Planen". */
  label?: string;
  text?: string;
  /** PNG URL, or the name of a file next to the data file. */
  image?: string;
  /** `image` of the background to show instead of the cycling one. */
  background?: string;
}

/** What the widget shows today: a dated entry or the question of the day. */
export interface Card {
  label: string;
  text?: string;
  image?: string;
}

/** A drawing behind the home-screen widget. */
export interface Background {
  /** File name next to the data file, without "-small.png" / "-medium.png". */
  image: string;
  /** Text colours that suit it, as hex. */
  text?: string;
  dim?: string;
  /** false = only shown on days that ask for it. */
  cycle?: boolean;
}

export interface Data {
  visits?: Visit[];
  days?: DayEntry[];
  /** Fallback pool; one per day, cycling in order. */
  questions?: string[];
  /** Home-screen backgrounds; one per day, cycling in order. */
  backgrounds?: Background[];
}

export type Dated<T> = T & { date: Date };
