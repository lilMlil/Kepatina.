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
export function words(v: string) {
  return v
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
export function matches(text: string, aliases: string[]) {
  return aliases.some((a) => {
    const key = words(a);
    return key.length >= 2 && (" " + text + " ").includes(" " + key + " ");
  });
}
