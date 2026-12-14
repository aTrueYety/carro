export interface Visit {
  title: string;
  /** ISO 8601; date-only means local midnight. */
  start: string;
  tentative?: boolean;
}

export interface Message {
  showFrom: string;
  text?: string;
  /** PNG URL. */
  image?: string;
}

export interface Data {
  visits?: Visit[];
  messages?: Message[];
}

export type Dated<T> = T & { date: Date };
