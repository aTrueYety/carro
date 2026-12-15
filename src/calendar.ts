import { dayKey, dayNumber } from "./dates";
import type { Background, Card, Data, DayEntry } from "./types";

function todaysEntry(data: Data, now: Date): DayEntry | undefined {
  const key = dayKey(now);
  return (data.days ?? []).find(d => d.date === key);
}

/** Today's dated entry if it has content, otherwise the question of the day. */
export function todaysCard(data: Data, now: Date): Card | undefined {
  const entry = todaysEntry(data, now);
  if (entry && (entry.label || entry.text || entry.image)) {
    return { label: entry.label ?? "I dag", text: entry.text, image: entry.image };
  }

  const questions = data.questions ?? [];
  if (questions.length === 0) return undefined;
  return { label: "Dagens spørsmål", text: questions[dayNumber(now) % questions.length] };
}

/** The background today's entry asks for, otherwise the next in the cycle. */
export function todaysBackground(data: Data, now: Date): Background | undefined {
  const backgrounds = data.backgrounds ?? [];
  const wanted = todaysEntry(data, now)?.background;
  const chosen = wanted && backgrounds.find(b => b.image === wanted);
  if (chosen) return chosen;

  const cycle = backgrounds.filter(b => b.cycle !== false);
  return cycle[dayNumber(now) % cycle.length];
}
