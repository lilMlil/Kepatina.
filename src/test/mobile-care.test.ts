import { it, expect } from "vitest";
import { widgetSummary } from "@/lib/native/widget";
import { decodeTag, encodeTag } from "@/lib/lost-tag";
it("shows only the first two valid tasks for existing pets", () => {
  const rows = ["12", "09", "11", "invalid"].map((title) => ({
    petId: "a",
    title: "task" + title,
    dueAt: "2026-01-01T" + title + ":00",
  }));
  rows.push({ petId: "removed", title: "hidden", dueAt: "2026-01-01T08:00" });
  const lines = widgetSummary([{ id: "a", name: "Poga" }], rows, [], "lv").split("\n");
  expect(lines).toHaveLength(2);
  expect(lines[0]).toContain("Poga · task09");
  expect(lines[1]).toContain("Poga · task11");
});
it("rejects malformed finder links", () => {
  expect(decodeTag(btoa('{"n":"Pet","p":123}'))).toBeNull();
  expect(decodeTag(btoa('{"n":"Pet","l":"bad"}'))).toBeNull();
  expect(decodeTag(encodeTag({ n: "Ķepa", l: "lv" }))?.n).toBe("Ķepa");
});
