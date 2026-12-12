import { it, expect } from "vitest";
import { planNotifications } from "@/lib/notify-plan";
import { matches, words } from "@/lib/planner";
import { validCode, parseReport, summary } from "@/lib/smart";
import { record, command } from "@/lib/journal";
import type { Pet } from "@/lib/reminders";
const now = new Date(2026, 11, 12, 10);
const reminder = {
  id: "a",
  petId: "a",
  title: "Vet",
  category: "visit",
  repeatDays: null,
  dueAt: "2027-12-12T10:00",
};
it("retains future one-off reminders and distant first repeats", () => {
  for (const repeatDays of [null, 365])
    expect(
      planNotifications({ reminders: [{ ...reminder, repeatDays }] }, now)[0]?.at.getFullYear(),
    ).toBe(2027);
});
it("skips months of stale repeats", () => {
  expect(
    planNotifications(
      { reminders: [{ ...reminder, repeatDays: 1, dueAt: "2026-01-02T09:00" }] },
      now,
    )[0]?.at,
  ).toEqual(new Date(2026, 11, 13, 9));
});
it.each([
  ["порошок лука", "лук"],
  ["кусочки шоколада", "шоколад"],
  ["экстракт винограда", "виноград"],
  ["sīpolu pulveris", "sīpoli"],
  ["oignons", "oignon"],
  ["onions", "onion"],
])("matches %s", (text, key) => expect(matches(words(text), [key])).toBe(true));
it("checks product digits", () => {
  expect(validCode("4006381333931")).toBe(true);
  expect(validCode("4006381333932")).toBe(false);
});
it("suggests valid local dates and recognizes vaccination", () => {
  expect(parseReport("Клиника А\nВакцинация 29.02.2028")).toMatchObject({
    date: "2028-02-29",
    vaccine: true,
  });
  expect(parseReport("31/02/2027").date).toBe("");
});
it("compares months across year boundary", () => {
  const row = {
    id: "a",
    petId: "p",
    category: "vet" as const,
    note: "",
    date: "2026-12-01",
    amountCents: 1000,
  };
  expect(
    summary(
      [row, { ...row, amountCents: 1500, date: "2027-01-01" }],
      "2027-01",
      new Date(2027, 0, 15),
    ),
  ).toEqual({ forecast: 3100, total: 1500, delta: 50, last: 1000 });
});
it("does not execute negated commands or write to another pet", () => {
  expect(command("не покормила")).toBeUndefined();
  expect(command("Я покормила")).toBe("feed");
  const pets: Pet[] = ["a", "b"].map((id) => ({ id, name: id, species: "Kaķis", createdAt: "" }));
  expect(record(pets, "a", "Anna", "water")[1]).toBe(pets[1]);
});
import { dueForNotification } from "@/lib/reminders";
it("sends web repeats once per occurrence without moving the pending task", () => {
  const r = { ...reminder, dueAt: "2026-12-01T10:00", repeatDays: 1 };
  const latest = dueForNotification([r], now.getTime())[0]!;
  expect(latest.dueAt).toBe(now.toISOString());
  expect(dueForNotification([{ ...r, notifiedFor: latest.dueAt }], now.getTime())).toHaveLength(0);
});
