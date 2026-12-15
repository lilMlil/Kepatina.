import type { Lang } from "./i18n";
export const titles = {
  ru: ["Карта ветклиник", "Энциклопедия видов и пород"],
  lv: ["Veterināro klīniku karte", "Sugu un šķirņu enciklopēdija"],
  en: ["Vet clinic map", "Species and breed guide"],
  fr: ["Carte des cliniques vétérinaires", "Encyclopédie des espèces et races"],
} as const satisfies Record<Lang, readonly [string, string]>;

export function clinicLinks(place: string, lang: Lang) {
  const term = {
    ru: "Ветеринарная клиника",
    lv: "Veterinārā klīnika",
    en: "Veterinary clinic",
    fr: "Clinique vétérinaire",
  }[lang];
  const query = encodeURIComponent([term, place.trim()].filter(Boolean).join(" "));
  return {
    map: "https://maps.google.com/maps?output=embed&hl=" + lang + "&q=" + query,
    external: "https://www.google.com/maps/search/?api=1&query=" + query,
  };
}
