import type { Lang } from "./i18n";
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
export const codes = ["lt", "et", "de", "nl", "pl", "sv", "fi"] as const;
const rows = {
  statusSafe: "Saugu|Ohutu|Sicher|Veilig|Bezpieczne|Säkert|Turvallinen",
  statusCaution:
    "Atsargiai|Ettevaatust|Vorsicht|Let op|Zachowaj ostrożność|Var försiktig|Ole varovainen",
  statusDanger: "Pavojinga|Ohtlik|Gefährlich|Gevaarlijk|Niebezpieczne|Farligt|Vaarallinen",
  ateIt:
    "Jei augintinis tai suėdė, nedelsdami paskambinkite veterinarijos gydytojui.|Kui su lemmik sõi seda, helista kohe loomaarstile.|Wenn dein Tier das gefressen hat, ruf sofort eine Tierarztpraxis an.|Heeft je huisdier dit gegeten? Bel dan onmiddellijk een dierenarts.|Jeśli zwierzę to zjadło, natychmiast zadzwoń do lekarza weterynarii.|Ring genast en veterinär om ditt djur har ätit detta.|Jos lemmikkisi söi tätä, soita heti eläinlääkärille.",
  disclaimer:
    "Ķepatiņa nenustato diagnozių ir nepakeičia veterinarijos gydytojo.|Ķepatiņa ei pane diagnoose ega asenda loomaarsti.|Ķepatiņa stellt keine Diagnosen und ersetzt keinen Tierarzt.|Ķepatiņa stelt geen diagnoses en vervangt geen dierenarts.|Ķepatiņa nie stawia diagnoz i nie zastępuje lekarza weterynarii.|Ķepatiņa ställer inga diagnoser och ersätter inte en veterinär.|Ķepatiņa ei tee diagnooseja eikä korvaa eläinlääkäriä.",
  offline:
    "Nėra interneto ryšio. Pakeitimai bus sinchronizuoti vėliau.|Internetiühendus puudub. Muudatused sünkroonitakse hiljem.|Offline. Änderungen werden später synchronisiert.|Geen internet. Wijzigingen worden later gesynchroniseerd.|Brak internetu. Zmiany zostaną zsynchronizowane później.|Ingen internetanslutning. Ändringar synkroniseras senare.|Ei verkkoyhteyttä. Muutokset synkronoidaan myöhemmin.",

  notifDenied:
    "Pranešimai užblokuoti. Įjunkite juos įrenginio nustatymuose.|Teavitused on blokeeritud. Luba need seadme seadetes.|Benachrichtigungen sind blockiert. Aktiviere sie in den Geräteeinstellungen.|Meldingen zijn geblokkeerd. Schakel ze in via de apparaatinstellingen.|Powiadomienia są zablokowane. Włącz je w ustawieniach urządzenia.|Aviseringar är blockerade. Aktivera dem i enhetens inställningar.|Ilmoitukset on estetty. Salli ne laitteen asetuksissa.",
  notifUnsupported:
    "Šis įrenginys nepalaiko pranešimų.|See seade ei toeta teavitusi.|Dieses Gerät unterstützt keine Benachrichtigungen.|Dit apparaat ondersteunt geen meldingen.|To urządzenie nie obsługuje powiadomień.|Enheten stöder inte aviseringar.|Tämä laite ei tue ilmoituksia.",
  tabHome: "Pradžia|Avaleht|Startseite|Home|Start|Hem|Etusivu",
  tabFood: "Apžvalga|Ülevaade|Übersicht|Overzicht|Przegląd|Översikt|Yleiskatsaus",
  tabSymptoms: "Simptomai|Sümptomid|Symptome|Symptomen|Objawy|Symtom|Oireet",
  tabReminders:
    "Priminimai|Meeldetuletused|Erinnerungen|Herinneringen|Przypomnienia|Påminnelser|Muistutukset",
  tabProfile: "Profilis|Profiil|Profil|Profiel|Profil|Profil|Profiili",
  greeting: "Sveiki!|Tere!|Hallo!|Hallo!|Cześć!|Hej!|Hei!",
  heroTitle:
    "Sveiki augintiniai, laimingi šeimininkai.|Terved lemmikud, õnnelikud omanikud.|Gesunde Tiere, glückliche Menschen.|Gezonde huisdieren, blije baasjes.|Zdrowe zwierzęta, szczęśliwi opiekunowie.|Friska djur, glada ägare.|Terveet lemmikit, iloiset omistajat.",
  heroBody:
    "Tikrinkite maistą ir planuokite skiepus.|Kontrolli toitu ja planeeri vaktsineerimisi.|Prüfe Lebensmittel und plane Impfungen.|Controleer voeding en plan vaccinaties.|Sprawdzaj żywność i planuj szczepienia.|Kontrollera mat och planera vaccinationer.|Tarkista ruoat ja suunnittele rokotukset.",
  settings: "Nustatymai|Seaded|Einstellungen|Instellingen|Ustawienia|Inställningar|Asetukset",
  language: "Kalba|Keel|Sprache|Taal|Język|Språk|Kieli",
  appearance: "Išvaizda|Välimus|Darstellung|Weergave|Wygląd|Utseende|Ulkoasu",
  light: "Šviesi|Hele|Hell|Licht|Jasny|Ljust|Vaalea",
  dark: "Tamsi|Tume|Dunkel|Donker|Ciemny|Mörkt|Tumma",
  notifTitle:
    "Pranešimai|Teavitused|Benachrichtigungen|Meldingen|Powiadomienia|Aviseringar|Ilmoitukset",
  notifEnable: "Įjungti|Lülita sisse|Aktivieren|Inschakelen|Włącz|Aktivera|Ota käyttöön",
  notifOn: "Įjungta|Sees|Aktiviert|Aan|Włączone|På|Käytössä",
  notifOff: "Išjungta|Väljas|Deaktiviert|Uit|Wyłączone|Av|Pois käytöstä",
  yourPets:
    "Jūsų augintiniai|Sinu lemmikud|Deine Haustiere|Je huisdieren|Twoje zwierzęta|Dina husdjur|Lemmikkisi",
  manage: "Tvarkyti|Halda|Verwalten|Beheren|Zarządzaj|Hantera|Hallitse",
  noPetsTitle:
    "Dar nėra augintinių|Lemmikuid pole veel|Noch keine Haustiere|Nog geen huisdieren|Brak zwierząt|Inga husdjur än|Ei vielä lemmikkejä",
  noPetsBody:
    "Sukurkite profilį priminimams gauti.|Loo profiil meeldetuletuste saamiseks.|Erstelle ein Tierprofil für Erinnerungen.|Maak een dierprofiel voor herinneringen.|Utwórz profil zwierzęcia, aby otrzymywać przypomnienia.|Skapa en djurprofil för påminnelser.|Luo lemmikkiprofiili muistutuksia varten.",
  addPet:
    "Pridėti augintinį|Lisa lemmik|Haustier hinzufügen|Huisdier toevoegen|Dodaj zwierzę|Lägg till husdjur|Lisää lemmikki",
  tools: "Įrankiai|Tööriistad|Werkzeuge|Hulpmiddelen|Narzędzia|Verktyg|Työkalut",
  save: "Išsaugoti|Salvesta|Speichern|Opslaan|Zapisz|Spara|Tallenna",
  cancel: "Atšaukti|Loobu|Abbrechen|Annuleren|Anuluj|Avbryt|Peruuta",
  delete: "Ištrinti|Kustuta|Löschen|Verwijderen|Usuń|Ta bort|Poista",
  done: "Atlikta|Valmis|Erledigt|Klaar|Gotowe|Klart|Valmis",
  account: "Paskyra|Konto|Konto|Account|Konto|Konto|Tili",
  signIn: "Prisijungti|Logi sisse|Anmelden|Inloggen|Zaloguj się|Logga in|Kirjaudu sisään",
  signOut: "Atsijungti|Logi välja|Abmelden|Uitloggen|Wyloguj się|Logga ut|Kirjaudu ulos",
  signUp:
    "Registruotis|Registreeru|Registrieren|Registreren|Zarejestruj się|Registrera dig|Rekisteröidy",
  email: "El. paštas|E-post|E-Mail|E-mail|E-mail|E-post|Sähköposti",
  password: "Slaptažodis|Parool|Passwort|Wachtwoord|Hasło|Lösenord|Salasana",
  petName: "Vardas|Nimi|Name|Naam|Imię|Namn|Nimi",
  species: "Rūšis|Liik|Tierart|Diersoort|Gatunek|Art|Laji",
  savePet: "Išsaugoti|Salvesta|Speichern|Opslaan|Zapisz|Spara|Tallenna",
  date: "Data|Kuupäev|Datum|Datum|Data|Datum|Päivämäärä",
  time: "Laikas|Kellaaeg|Uhrzeit|Tijd|Godzina|Tid|Aika",
  addReminder:
    "Pridėti priminimą|Lisa meeldetuletus|Erinnerung hinzufügen|Herinnering toevoegen|Dodaj przypomnienie|Lägg till påminnelse|Lisää muistutus",
  exTitle: "Išlaidos|Kulud|Ausgaben|Uitgaven|Wydatki|Utgifter|Kulut",
  documentsTitle: "Dokumentai|Dokumendid|Dokumente|Documenten|Dokumenty|Dokument|Asiakirjat",
  medsTitle: "Vaistai|Ravimid|Medikamente|Medicijnen|Leki|Läkemedel|Lääkkeet",
  memoryTitle: "Prisiminimai|Mälestused|Erinnerungsalbum|Herinneringen|Wspomnienia|Minnen|Muistot",
  tagTitle: "QR žetonas|QR-märgis|QR-Marke|QR-penning|Adresówka QR|QR-bricka|QR-tunniste",
  hTitle: "Sveikata|Tervis|Gesundheit|Gezondheid|Zdrowie|Hälsa|Terveys",
  vsTitle: "Skiepai|Vaktsineerimised|Impfungen|Vaccinaties|Szczepienia|Vaccinationer|Rokotukset",
  careGuides: "Priežiūra|Hooldus|Pflegehinweise|Verzorging|Pielęgnacja|Skötselråd|Hoito-ohjeet",
  ppTitle:
    "Augintinio pasas|Lemmikloomapass|Heimtierausweis|Dierenpaspoort|Paszport zwierzęcia|Djurpass|Lemmikkipassi",
} satisfies Partial<Record<keyof import("./i18n").Dict, string>>;
export function translated(code: Locale) {
  const i = codes.findIndex((x) => x === code);
  return i < 0
    ? {}
    : Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v.split("|")[i]]));
}
