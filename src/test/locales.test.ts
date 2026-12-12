import { it, expect } from "vitest";
import {
  languages,
  localeOf,
  baseLanguage,
  translated,
  cardLabels,
  type Locale,
} from "@/lib/locales";
import { createBackupArchive, readBackupArchive } from "@/lib/backup-archive";
import { emptyState } from "@/lib/family-state";
it.each(Object.keys(languages) as Locale[])("restores %s after reinstall", async (locale) => {
  const settings = { lang: baseLanguage(locale), locale, theme: "dark" } as const;
  const archive = await createBackupArchive(
    { ...emptyState, owner: { name: "Test", photo: null } },
    settings,
    [],
  );
  expect(localeOf((await readBackupArchive(archive)).settings)).toBe(locale);
  expect(cardLabels(locale)).toHaveLength(4);
  if (settings.lang === "en" && !locale.startsWith("en")) {
    const copy = Object.values(translated(locale));
    expect(copy.length).toBeGreaterThan(40);
    expect(copy.every(Boolean)).toBe(true);
  }
});
