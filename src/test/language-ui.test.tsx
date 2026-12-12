import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { languages, codes, translated, type Locale } from "@/lib/locales";
import { LanguageCarousel, flags } from "@/components/LanguageCarousel";
import { settingsCopy } from "@/lib/settings-copy";
import { activate, localCopy, translateTemplate, dictionary } from "@/lib/translation";
import { dicts } from "@/lib/i18n";
afterEach(async () => {
  cleanup();
  vi.unstubAllGlobals();
  await activate("lv");
});
const list = Object.keys(languages) as Locale[];
it.each(list)("shows %s before its flag and cycles in both directions", (code) => {
  const change = vi.fn();
  render(<LanguageCarousel value={code} label="Language" onChange={change} />);
  expect(screen.getByText(languages[code]).nextElementSibling?.textContent).toBe(flags[code]);
  const buttons = screen.getAllByRole("button");
  fireEvent.click(buttons[1]!);
  expect(change).toHaveBeenLastCalledWith(list[(list.indexOf(code) + 1) % list.length]);
  fireEvent.keyDown(buttons[0]!, { key: "ArrowLeft" });
  expect(change).toHaveBeenLastCalledWith(list.at(list.indexOf(code) - 1));
  const group = screen.getByRole("group");
  fireEvent.touchStart(group, { touches: [{ clientX: 180, clientY: 45 }] });
  fireEvent.touchEnd(group, { changedTouches: [{ clientX: 50, clientY: 50 }] });
  expect(change).toHaveBeenCalledTimes(3);
});
it.each(codes)("has all settings in %s", (code) => {
  const copy = settingsCopy(code);
  expect(Object.keys(copy)).toHaveLength(14);
  for (const v of [...Object.values(copy), ...Object.values(translated(code))])
    expect(String(v).trim()).not.toMatch(/^$|^undefined$/);
});
it("preserves tokens and URLs", async () => {
  expect(
    await translateTemplate("Hello {name} Ķepatiņa https://example.com", {
      translate: async (t) => t.toUpperCase(),
    }),
  ).toBe("HELLO {name} Ķepatiņa https://example.com");
});
it("translates nested copy, preserves manual wording and clears the previous language", async () => {
  vi.stubGlobal("Translator", {
    create: async ({ targetLanguage: l }: { targetLanguage: string }) => ({
      translate: async (t: string) => l + "-" + t,
    }),
  });
  await activate("de");
  const d = dictionary(dicts.en, "de");
  expect(d.settings).toBe("Einstellungen");
  const texts = localCopy({ items: ["Test sentence"] }, "en");
  expect(texts.items[0]).toBe("Test sentence");
  await vi.waitFor(() => expect(texts.items[0]).toBe("de-Test sentence"));
  await activate("en-US");
  expect(localCopy("Test sentence", "en")).toBe("Test sentence");
});
