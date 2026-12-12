import { codes, type Locale } from "./locales";
const lines = {
  backupTitle:
    "Atsarginė kopija|Varukoopia|Datensicherung|Back-up|Kopia zapasowa|Säkerhetskopia|Varmuuskopio",
  backupBody:
    "Duomenys saugomi įrenginyje, o prisijungus – ir debesyje. Išsaugokite kopiją faile, kad galėtumėte atkurti duomenis iš naujo įdiegę programėlę.|Andmed salvestatakse seadmesse ja sisselogimisel ka pilve. Salvesta koopia faili, et saaksid andmed pärast rakenduse uuesti paigaldamist taastada.|Deine Daten werden auf dem Gerät gespeichert und nach der Anmeldung auch in der Cloud. Sichere eine Kopie als Datei, um deine Daten nach einer Neuinstallation wiederherzustellen.|Je gegevens staan op dit apparaat en na het inloggen ook in de cloud. Bewaar een kopie in een bestand om je gegevens na herinstallatie te herstellen.|Dane są zapisywane na urządzeniu, a po zalogowaniu również w chmurze. Zapisz kopię w pliku, aby odzyskać dane po ponownej instalacji aplikacji.|Dina uppgifter sparas på enheten och även i molnet när du är inloggad. Spara en kopia i en fil för att återställa uppgifterna efter en ominstallation.|Tiedot tallennetaan laitteelle ja kirjautumisen jälkeen myös pilveen. Tallenna kopio tiedostoon, jotta voit palauttaa tiedot uudelleenasennuksen jälkeen.",
  exportBtn:
    "Išsaugoti kopiją faile|Salvesta koopia faili|Kopie als Datei speichern|Kopie opslaan als bestand|Zapisz kopię w pliku|Spara en kopia i en fil|Tallenna kopio tiedostoon",
  importBtn:
    "Atkurti iš failo|Taasta failist|Aus Datei wiederherstellen|Herstellen uit bestand|Przywróć z pliku|Återställ från fil|Palauta tiedostosta",
  importQTitle:
    "Atkurti duomenis?|Kas taastada andmed?|Daten wiederherstellen?|Gegevens herstellen?|Przywrócić dane?|Återställa uppgifter?|Palautetaanko tiedot?",
  importQBody:
    "Šio įrenginio duomenis pakeis failo duomenys.|Seadme andmed asendatakse failis olevate andmetega.|Die Daten auf diesem Gerät werden durch die Daten aus der Datei ersetzt.|De gegevens op dit apparaat worden vervangen door die uit het bestand.|Dane na tym urządzeniu zostaną zastąpione danymi z pliku.|Uppgifterna på enheten ersätts med uppgifterna i filen.|Laitteen tiedot korvataan tiedoston tiedoilla.",
  importQConfirm: "Atkurti|Taasta|Wiederherstellen|Herstellen|Przywróć|Återställ|Palauta",
  imported:
    "Duomenys atkurti.|Andmed on taastatud.|Daten wiederhergestellt.|Gegevens hersteld.|Przywrócono dane.|Uppgifterna har återställts.|Tiedot palautettu.",
  importBad:
    "Netinkamas atsarginės kopijos failas.|Vigane varukoopiafail.|Ungültige Sicherungsdatei.|Ongeldig back-upbestand.|Nieprawidłowy plik kopii zapasowej.|Ogiltig säkerhetskopia.|Virheellinen varmuuskopiotiedosto.",
  exportFail:
    "Nepavyko sukurti atsarginės kopijos.|Varukoopia loomine nurjus.|Sicherung fehlgeschlagen.|Back-up maken mislukt.|Nie udało się utworzyć kopii zapasowej.|Det gick inte att skapa en säkerhetskopia.|Varmuuskopiointi epäonnistui.",
  privacy:
    "Privatumo politika|Privaatsuspoliitika|Datenschutzerklärung|Privacybeleid|Polityka prywatności|Integritetspolicy|Tietosuojakäytäntö",
  loading:
    "Atsisiunčiamas kalbos paketas…|Keelepaketi allalaadimine…|Sprachpaket wird geladen…|Taalpakket downloaden…|Pobieranie pakietu językowego…|Hämtar språkpaket…|Ladataan kielipakettia…",
  retry:
    "Bandyti dar kartą|Proovi uuesti|Erneut versuchen|Opnieuw proberen|Ponów próbę|Försök igen|Yritä uudelleen",
  partial:
    "Kai kurie tekstai rodomi anglų kalba.|Osa tekste on inglise keeles.|Einige Texte werden auf Englisch angezeigt.|Sommige teksten worden in het Engels weergegeven.|Niektóre teksty są wyświetlane po angielsku.|Vissa texter visas på engelska.|Osa teksteistä näkyy englanniksi.",
};
export function settingsCopy(code: Locale): Partial<Record<keyof typeof lines, string>> {
  const i = codes.findIndex((x) => x === code);
  return i < 0
    ? {}
    : Object.fromEntries(Object.entries(lines).map(([k, v]) => [k, v.split("|")[i]]));
}
