import { it, expect } from "vitest";
import { estimate, happens, words, matches, offset } from "@/lib/planner";
it("counts calendar days through the autumn clock change", () => {
  const s = { date: "2026-10-24", grams: 250, daily: 100, name: "test" };
  expect(estimate(s, "2026-10-25")).toEqual({ left: 150, days: 1, empty: "2026-10-26" });
  expect(estimate(s, "2026-11-02").left).toBe(0);
});
it("rolls dates through leap days and year boundaries", () => {
  expect(offset("2028-02-28", 1)).toBe("2028-02-29");
  expect(offset("2026-12-31", 1)).toBe("2027-01-01");
});
it("shows repeat occurrences only from the stored due date", () => {
  const r = {
    id: "r",
    petId: "p",
    category: "",
    title: "test",
    dueAt: "2026-10-24T11:00:00",
    repeatDays: 2,
  };
  expect(happens(r, "2026-10-22")).toBe(false);
  expect(happens(r, "2026-10-25")).toBe(false);
  expect(happens(r, "2026-10-26")).toBe(true);
  expect(happens({ ...r, repeatDays: null }, "2026-10-26")).toBe(false);
});
it("matches whole terms across punctuation and accents", () => {
  expect(matches(words("Sastāvs: SOKOLADE, 1%"), ["šokolāde"])).toBe(true);
  expect(matches(words("луковица"), ["лук"])).toBe(false);
  expect(matches(words("sel, chocolat\nnoir"), ["chocolat noir"])).toBe(true);
});
