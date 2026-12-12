import type { Dict } from "../i18n";
import type { Locale } from "../locales";
import { de } from "./de";
import { et } from "./et";
import { fi } from "./fi";
import { lt } from "./lt";
import { nl } from "./nl";
import { pl } from "./pl";
import { sv } from "./sv";

export type Overlay = Partial<Record<keyof Dict, string>>;

// Translations for languages that do not have a full dictionary in i18n.ts.
// Anything missing here falls back to English until it is translated.
export const overlays: Partial<Record<Locale, Overlay>> = { lt, et, de, nl, pl, sv, fi };
