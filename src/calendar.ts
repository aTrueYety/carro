import { dayKey, dayNumber } from "./dates";
import type { Background, Card, Data } from "./types";

/** Today's dated entry if there is one, otherwise the question of the day. */
export function todaysCard(data: Data, now: Date): Card | undefined {
  const key = dayKey(now);
  const entry = (data.days ?? []).find(d => d.date === key);
  if (entry) return { label: entry.label ?? "I dag", text: entry.text, image: entry.image };

  const questions = data.questions ?? [];
  if (questions.length === 0) return undefined;
  return { label: "Dagens spørsmål", text: questions[dayNumber(now) % questions.length] };
}

/** Today's background, cycling like the questions. */
export function todaysBackground(data: Data, now: Date): Background | undefined {
  const backgrounds = data.backgrounds ?? [];
  return backgrounds[dayNumber(now) % backgrounds.length];
}
