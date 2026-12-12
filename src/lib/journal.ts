import type { Pet } from "./reminders";
export type Action = "feed" | "water" | "walk" | "task" | "dose" | "undo";
export type Entry = { at: number; actor: string; action: Action; detail: string };
export function record(
  pets: Pet[],
  id: string,
  actor: string,
  action: Action,
  detail = "",
  at = Date.now(),
) {
  return pets.map((p) =>
    p.id !== id
      ? p
      : { ...p, journal: [{ actor, at, action, detail }, ...(p.journal || [])].slice(0, 100) },
  );
}
export function command(text: string) {
  const q = text
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/, "");
  const phrases = {
    feed: [
      "покормила",
      "покормил",
      "я покормила",
      "я покормил",
      "fed",
      "i fed",
      "pabaroju",
      "j’ai nourri",
      "j'ai nourri",
    ],
    water: [
      "заменила воду",
      "заменил воду",
      "вода",
      "water",
      "changed water",
      "ūdens",
      "nomainīju ūdeni",
      "eau",
    ],
    walk: ["прогулка", "погуляли", "walk", "pastaiga", "promenade"],
    "/documents": [
      "документы",
      "открой документы",
      "documents",
      "open documents",
      "dokumenti",
      "ouvrir les documents",
    ],
    "/food": ["продукты", "food", "pārtika", "aliments"],
    "/expenses": ["расходы", "expenses", "izdevumi", "dépenses"],
    "/reminders": ["напоминания", "reminders", "atgādinājumi", "rappels"],
    "/health": ["здоровье", "health", "veselība", "santé"],
  } as const;
  return (Object.keys(phrases) as (keyof typeof phrases)[]).find((k) =>
    phrases[k].some((x) => x === q),
  );
}
