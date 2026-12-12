import { localDate } from "./meds";
import type { Reminder } from "./reminders";
export type Stock = { name: string; grams: number; daily: number; date: string };
export function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}
export function offset(date: string, n: number) {
  const d = new Date(date + "T12:00");
  d.setDate(d.getDate() + n);
  return localDate(d);
}
export function estimate(s: Stock, today: string) {
  const left = Math.max(0, s.grams - Math.max(0, daysBetween(s.date, today)) * s.daily);
  return {
    left,
    days: Math.floor(left / s.daily),
    empty: offset(s.date, Math.floor(s.grams / s.daily)),
  };
}
export function happens(r: Reminder, date: string) {
  const delta = daysBetween(localDate(new Date(r.dueAt)), date);
  return delta === 0 || (delta > 0 && !!r.repeatDays && delta % r.repeatDays === 0);
}
// Only fold reviewed spelling variants. Avoid substring hits such as onion in union.
const variants: Record<string, string> = Object.create(null);
for (const group of [
  "лук лука луку луком луке луковый луковая лукового луковым",
  "чеснок чеснока чесноком чесночный чесночного",
  "шоколад шоколада шоколадом шоколаде шоколадный шоколадная шоколадного",
  "виноград винограда виноградом виноградный виноградного",
  "ксилит ксилита ксилитом",
  "изюм изюма изюмом",
  "кофеин кофеина кофеином",
  "onion onions",
  "grape grapes",
  "raisin raisins",
  "chocolate chocolates",
  "oignon oignons",
  "chocolat chocolats",
  "raisin raisins",
  "sipoli sipolu sipols sipoliem",
  "sokolade sokolades sokoladi",
  "vinogas vinogu vinogam",
]) {
  const [key, ...other] = group.split(" ");
  for (const term of other) variants[term] = key!;
}
export function words(v: string) {
  return v
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(/ +/)
    .map((x) => (Object.hasOwn(variants, x) ? variants[x] : x))
    .join(" ");
}
export function matches(text: string, aliases: string[]) {
  return aliases.some((a) => {
    const key = words(a);
    return key.length >= 2 && (" " + text + " ").includes(" " + key + " ");
  });
}
