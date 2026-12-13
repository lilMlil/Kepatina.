import { decodeTag, encodeTag } from "@/lib/lost-tag";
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

import { accountCopy, accountFor } from "@/lib/account-i18n";
import { navigationFor, overlays } from "@/lib/translations";
import { dicts } from "@/lib/i18n";

it.each(Object.keys(languages) as Locale[])("has complete account copy for %s", (locale) => {
  const account = accountFor({ locale, lang: baseLanguage(locale) });
  expect(Object.keys(account).sort()).toEqual(Object.keys(accountCopy.en).sort());
  expect(Object.values(account).every((v) => v.trim())).toBe(true);
  if (locale.startsWith("en")) expect(account).toBe(accountCopy.en);
  else expect(account).not.toBe(accountCopy.en);
});

it.each(Object.keys(languages) as Locale[])("checks translated entries for %s", (locale) => {
  const copy = translated(locale);
  expect(Object.keys(copy).sort()).toEqual(Object.keys(dicts.en).sort());
  if (overlays[locale]) expect(navigationFor(locale)?.back).toBeTruthy();
  expect(decodeTag(encodeTag({ n: "Ķepa", l: locale }))?.l).toBe(locale);
  for (const key of Object.keys(copy) as (keyof typeof copy)[]) {
    const original = dicts.en[key];
    const value = copy[key]!;
    expect(original, key).toBeDefined();
    expect(Array.isArray(value), key).toBe(Array.isArray(original));
    if (Array.isArray(original)) expect(value).toHaveLength(original.length);
    for (const item of [value].flat()) expect(item.trim(), key).toBeTruthy();
    expect(
      String(value)
        .match(/\{\w+\}/g)
        ?.sort(),
    ).toEqual(
      String(original)
        .match(/\{\w+\}/g)
        ?.sort(),
    );
  }
});
