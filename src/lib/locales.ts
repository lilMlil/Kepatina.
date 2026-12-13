import { dicts, type Lang } from "./i18n";
import { overlays } from "./translations";
export const languages = {
  lv: "Latviešu",
  en: "English",
  ru: "Русский",
  fr: "Français",
  lt: "Lietuvių",
  et: "Eesti",
  "en-GB": "English (UK)",
  de: "Deutsch",
  nl: "Nederlands",
  pl: "Polski",
  "en-CA": "English (Canada)",
  "en-US": "English (US)",
  sv: "Svenska",
  fi: "Suomi",
};
export type Locale = keyof typeof languages;
export function baseLanguage(code: Locale): Lang {
  return code === "lv" || code === "ru" || code === "fr" ? code : "en";
}
export function localeOf(s: { locale?: Locale; lang: Lang }): Locale {
  return s.locale && Object.hasOwn(languages, s.locale) ? s.locale : s.lang;
}
export const cards = {
  lv: [
    "Pagaidu aprūpētājs",
    "Privāts QR piekariņš",
    "QR bez tālruņa numura",
    "Kopīgo aprūpes uzdevumus uz noteiktu laiku",
  ],
  ru: [
    "Временный опекун",
    "Приватный QR-адресник",
    "Создать QR-код без номера телефона",
    "Передать уход за питомцем на время",
  ],
  fr: [
    "Garde temporaire",
    "Médaille QR privée",
    "Créer un QR sans numéro de téléphone",
    "Confier les soins pour une durée limitée",
  ],
  en: [
    "Temporary sitter",
    "Private QR tag",
    "Create a QR code without a phone number",
    "Share care tasks for a limited time",
  ],
  lt: [
    "Laikinas globėjas",
    "Privatus QR žetonas",
    "QR kodas be telefono numerio",
    "Laikinai patikėkite augintinio priežiūrą",
  ],
  et: [
    "Ajutine hoidja",
    "Privaatne QR-märgis",
    "QR-kood ilma telefoninumbrita",
    "Jaga ajutiselt hooldusülesandeid",
  ],
  de: [
    "Vorübergehende Betreuung",
    "Private QR-Marke",
    "QR-Code ohne Telefonnummer",
    "Pflegeaufgaben auf Zeit teilen",
  ],
  nl: [
    "Tijdelijke oppas",
    "Privé-QR-penning",
    "QR-code zonder telefoonnummer",
    "Deel zorgtaken voor een beperkte tijd",
  ],
  pl: [
    "Tymczasowy opiekun",
    "Prywatna adresówka QR",
    "Kod QR bez numeru telefonu",
    "Udostępnij zadania na określony czas",
  ],
  sv: [
    "Tillfällig djurvakt",
    "Privat QR-bricka",
    "QR-kod utan telefonnummer",
    "Dela skötseluppgifter under en begränsad tid",
  ],
  fi: [
    "Tilapäinen hoitaja",
    "Yksityinen QR-tunniste",
    "QR-koodi ilman puhelinnumeroa",
    "Jaa hoitotehtävät määräajaksi",
  ],
} as const;
export function cardLabels(code: Locale) {
  return cards[code as keyof typeof cards] ?? cards.en;
}
export function translated(code: Locale) {
  return overlays[code] ?? dicts[baseLanguage(code)];
}
