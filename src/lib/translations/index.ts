import type { Dict } from "../i18n";
import type { Locale } from "../locales";
import { de, navigation as deNav } from "./de";
import { et, navigation as etNav } from "./et";
import { fi, navigation as fiNav } from "./fi";
import { lt, navigation as ltNav } from "./lt";
import { nl, navigation as nlNav } from "./nl";
import { pl, navigation as plNav } from "./pl";
import { sv, navigation as svNav } from "./sv";

export const overlays: Partial<Record<Locale, Dict>> = { lt, et, de, nl, pl, sv, fi };

const navigation: Partial<Record<Locale, typeof deNav>> = {
  de: deNav,
  nl: nlNav,
  pl: plNav,
  sv: svNav,
  fi: fiNav,
  lt: ltNav,
  et: etNav,
};

export function navigationFor(code: Locale) {
  return navigation[code];
}
