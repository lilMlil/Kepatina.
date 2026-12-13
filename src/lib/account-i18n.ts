import { localeOf, type Locale } from "./locales";

/** Texts for password reset, account deletion and backups (kept apart from the main dictionaries). */
export interface AccountCopy {
  showPw: string;
  hidePw: string;
  forgot: string;
  needEmail: string;
  resetSent: string;
  newPwTitle: string;
  newPwBody: string;
  newPw: string;
  savePw: string;
  pwSaved: string;
  banner: string;
  deleteBtn: string;
  deleteTitle: string;
  deleteBody: string;
  deleteFamilyNote: string;
  deleteConfirm: string;
  deleted: string;
  deleteFail: string;
  backupTitle: string;
  backupBody: string;
  exportBtn: string;
  importBtn: string;
  importQTitle: string;
  importQBody: string;
  importQConfirm: string;
  imported: string;
  importBad: string;
  exportFail: string;
  storageFull: string;
  sharePet: string;
  stopSharingPet: string;
  sharedByFamily: string;
  sharePetDescription: string;
  petShared: string;
  petUnshared: string;
  petShareError: string;
}

export const accountCopy: Record<Exclude<Locale, `en-${string}`>, AccountCopy> = {
  lv: {
    showPw: "Parādīt paroli",
    hidePw: "Paslēpt paroli",
    forgot: "Aizmirsi paroli?",
    needEmail: "Ieraksti savu e-pastu un nospied vēlreiz.",
    resetSent: "Ja šāds konts pastāv, uz e-pastu nosūtīta saite paroles maiņai.",
    newPwTitle: "Jauna parole",
    newPwBody: "Ieraksti jauno paroli savam kontam.",
    newPw: "Jaunā parole",
    savePw: "Saglabāt paroli",
    pwSaved: "Parole nomainīta.",
    banner: "Iestati jaunu paroli",
    deleteBtn: "Dzēst kontu",
    deleteTitle: "Dzēst kontu?",
    deleteBody:
      "Konts un visi mākoņa dati tiks neatgriezeniski dzēsti. Dati šajā tālrunī paliks, līdz tu tos izdzēsīsi vai noņemsi lietotni.",
    deleteFamilyNote:
      " Tu esi ģimenes izveidotājs — vadība pāries nākamajam dalībniekam, un kopīgie dati paliks viņiem.",
    deleteConfirm: "Dzēst",
    deleted: "Konts dzēsts.",
    deleteFail: "Neizdevās dzēst kontu",
    backupTitle: "Rezerves kopija",
    backupBody:
      "Tavi dati tiek glabāti šajā tālrunī (un mākonī, ja esi pieteicies). Saglabā kopiju failā — tā palīdzēs atjaunot datus, ja tālrunis pazustu vai lietotne tiktu dzēsta.",
    exportBtn: "Saglabāt kopiju failā",
    importBtn: "Atjaunot no faila",
    importQTitle: "Atjaunot datus?",
    importQBody: "Pašreizējie dati šajā ierīcē tiks aizvietoti ar datiem no faila.",
    importQConfirm: "Atjaunot",
    imported: "Dati atjaunoti.",
    importBad: "Šis nav derīgs Ķepatiņa kopijas fails.",
    exportFail: "Neizdevās izveidot kopiju.",
    storageFull:
      "Tālruņa atmiņa ir pilna — jaunākās izmaiņas netika saglabātas. Izveido rezerves kopiju iestatījumos.",
    sharePet: "Kopīgot ar ģimeni",
    stopSharingPet: "Pārtraukt kopīgošanu",
    sharedByFamily: "Kopīgo ģimenes loceklis",
    sharePetDescription:
      "Tiks kopīgots mīluļa profils, atgādnes un aprūpes ieraksti; failu saturs paliek tikai šajā tālrunī.",
    petShared: "Mīluļa profils un aprūpes ieraksti tagad ir kopīgi.",
    petUnshared: "Mīluļa profils vairs netiek kopīgots.",
    petShareError: "Neizdevās mainīt kopīgošanu. Mēģini vēlreiz.",
  },
  en: {
    showPw: "Show password",
    hidePw: "Hide password",
    forgot: "Forgot password?",
    needEmail: "Enter your email and tap again.",
    resetSent: "If this account exists, we sent a password reset link to your email.",
    newPwTitle: "New password",
    newPwBody: "Enter a new password for your account.",
    newPw: "New password",
    savePw: "Save password",
    pwSaved: "Password changed.",
    banner: "Set a new password",
    deleteBtn: "Delete account",
    deleteTitle: "Delete account?",
    deleteBody:
      "Your account and all cloud data will be permanently deleted. Data on this phone stays until you delete it or remove the app.",
    deleteFamilyNote:
      " You created the family group — the next member will take over and keep the shared data.",
    deleteConfirm: "Delete",
    deleted: "Account deleted.",
    deleteFail: "Couldn't delete the account",
    backupTitle: "Backup",
    backupBody:
      "Your data is kept on this phone (and in the cloud if you're signed in). Save a copy to a file — it lets you restore everything if the phone is lost or the app is removed.",
    exportBtn: "Save a copy to a file",
    importBtn: "Restore from a file",
    importQTitle: "Restore data?",
    importQBody: "The data on this device will be replaced with the data from the file.",
    importQConfirm: "Restore",
    imported: "Data restored.",
    importBad: "This is not a valid Ķepatiņa backup file.",
    exportFail: "Couldn't create the backup.",
    storageFull:
      "Phone storage is full — the latest changes were not saved. Make a backup in Settings.",
    sharePet: "Share with family",
    stopSharingPet: "Stop sharing",
    sharedByFamily: "Shared by a family member",
    sharePetDescription:
      "The pet profile, reminders, and care records will be shared; file contents stay on this phone.",
    petShared: "The pet profile and care records are now shared.",
    petUnshared: "The pet profile is no longer shared.",
    petShareError: "Couldn't change sharing. Please try again.",
  },
  ru: {
    showPw: "Показать пароль",
    hidePw: "Скрыть пароль",
    forgot: "Забыли пароль?",
    needEmail: "Введите e-mail и нажмите ещё раз.",
    resetSent: "Если такой аккаунт есть, мы отправили на почту ссылку для смены пароля.",
    newPwTitle: "Новый пароль",
    newPwBody: "Введите новый пароль для вашего аккаунта.",
    newPw: "Новый пароль",
    savePw: "Сохранить пароль",
    pwSaved: "Пароль изменён.",
    banner: "Задайте новый пароль",
    deleteBtn: "Удалить аккаунт",
    deleteTitle: "Удалить аккаунт?",
    deleteBody:
      "Аккаунт и все данные в облаке будут удалены навсегда. Данные на этом телефоне останутся, пока вы не удалите их или само приложение.",
    deleteFamilyNote:
      " Вы создали семейную группу — управление перейдёт следующему участнику, и общие данные останутся у него.",
    deleteConfirm: "Удалить",
    deleted: "Аккаунт удалён.",
    deleteFail: "Не удалось удалить аккаунт",
    backupTitle: "Резервная копия",
    backupBody:
      "Ваши данные хранятся на этом телефоне (и в облаке, если вы вошли в аккаунт). Сохраните копию в файл — она поможет восстановить всё, если телефон потеряется или приложение удалят.",
    exportBtn: "Сохранить копию в файл",
    importBtn: "Восстановить из файла",
    importQTitle: "Восстановить данные?",
    importQBody: "Данные на этом устройстве будут заменены данными из файла.",
    importQConfirm: "Восстановить",
    imported: "Данные восстановлены.",
    importBad: "Это не файл резервной копии Ķepatiņa.",
    exportFail: "Не удалось создать копию.",
    storageFull:
      "Память телефона заполнена — последние изменения не сохранены. Сделайте резервную копию в настройках.",
    sharePet: "Поделиться с семьёй",
    stopSharingPet: "Перестать делиться",
    sharedByFamily: "Опубликовано членом семьи",
    sharePetDescription:
      "Будут доступны профиль питомца, напоминания и записи об уходе; файлы останутся только на этом телефоне.",
    petShared: "Профиль питомца и записи об уходе доступны семье.",
    petUnshared: "Профиль питомца больше не доступен семье.",
    petShareError: "Не удалось изменить доступ. Попробуйте ещё раз.",
  },
  fr: {
    showPw: "Afficher le mot de passe",
    hidePw: "Masquer le mot de passe",
    forgot: "Mot de passe oublié ?",
    needEmail: "Saisissez votre e-mail puis appuyez de nouveau.",
    resetSent:
      "Si ce compte existe, un lien de réinitialisation du mot de passe a été envoyé à votre e-mail.",
    newPwTitle: "Nouveau mot de passe",
    newPwBody: "Saisissez un nouveau mot de passe pour votre compte.",
    newPw: "Nouveau mot de passe",
    savePw: "Enregistrer le mot de passe",
    pwSaved: "Mot de passe modifié.",
    banner: "Définir un nouveau mot de passe",
    deleteBtn: "Supprimer le compte",
    deleteTitle: "Supprimer le compte ?",
    deleteBody:
      "Votre compte et toutes les données du cloud seront supprimés définitivement. Les données de ce téléphone restent jusqu’à ce que vous les supprimiez ou désinstalliez l’application.",
    deleteFamilyNote:
      " Vous avez créé le groupe familial — le membre suivant en deviendra responsable et gardera les données partagées.",
    deleteConfirm: "Supprimer",
    deleted: "Compte supprimé.",
    deleteFail: "Impossible de supprimer le compte",
    backupTitle: "Sauvegarde",
    backupBody:
      "Vos données sont conservées sur ce téléphone (et dans le cloud si vous êtes connecté). Enregistrez une copie dans un fichier pour tout restaurer si le téléphone est perdu ou l’application supprimée.",
    exportBtn: "Enregistrer une copie dans un fichier",
    importBtn: "Restaurer depuis un fichier",
    importQTitle: "Restaurer les données ?",
    importQBody: "Les données de cet appareil seront remplacées par celles du fichier.",
    importQConfirm: "Restaurer",
    imported: "Données restaurées.",
    importBad: "Ce n’est pas un fichier de sauvegarde Ķepatiņa valide.",
    exportFail: "Impossible de créer la sauvegarde.",
    storageFull:
      "La mémoire du téléphone est pleine — les dernières modifications n’ont pas été enregistrées. Faites une sauvegarde dans les réglages.",
    sharePet: "Partager avec la famille",
    stopSharingPet: "Arrêter le partage",
    sharedByFamily: "Partagé par un membre de la famille",
    sharePetDescription:
      "Le profil, les rappels et les données de soins seront partagés ; les fichiers restent sur ce téléphone.",
    petShared: "Le profil et les données de soins sont maintenant partagés.",
    petUnshared: "Le profil de l’animal n’est plus partagé.",
    petShareError: "Impossible de modifier le partage. Réessayez.",
  },
  de: {
    showPw: "Passwort anzeigen",
    hidePw: "Passwort ausblenden",
    forgot: "Passwort vergessen?",
    needEmail: "Gib deine E-Mail-Adresse ein und tippe erneut.",
    resetSent:
      "Falls das Konto existiert, wurde ein Link zum Zurücksetzen des Passworts per E-Mail verschickt.",
    newPwTitle: "Neues Passwort",
    newPwBody: "Gib ein neues Passwort für dein Konto ein.",
    newPw: "Neues Passwort",
    savePw: "Passwort speichern",
    pwSaved: "Passwort geändert.",
    banner: "Neues Passwort festlegen",
    deleteBtn: "Konto löschen",
    deleteTitle: "Konto löschen?",
    deleteBody:
      "Dein Konto und alle Cloud-Daten werden unwiderruflich gelöscht. Die Daten auf diesem Telefon bleiben erhalten, bis du sie oder die App löschst.",
    deleteFamilyNote:
      " Du hast die Familiengruppe erstellt. Das nächste Mitglied übernimmt die Leitung und behält die gemeinsamen Daten.",
    deleteConfirm: "Löschen",
    deleted: "Konto gelöscht.",
    deleteFail: "Konto konnte nicht gelöscht werden.",
    backupTitle: "Datensicherung",
    backupBody:
      "Deine Daten liegen auf diesem Telefon und bei Anmeldung auch in der Cloud. Sichere sie in einer Datei, um sie nach einem Geräteverlust oder einer Deinstallation wiederherzustellen.",
    exportBtn: "Kopie in Datei speichern",
    importBtn: "Aus Datei wiederherstellen",
    importQTitle: "Daten wiederherstellen?",
    importQBody: "Die Daten auf diesem Gerät werden durch die Daten aus der Datei ersetzt.",
    importQConfirm: "Wiederherstellen",
    imported: "Daten wiederhergestellt.",
    importBad: "Keine gültige Ķepatiņa-Sicherungsdatei.",
    exportFail: "Sicherung fehlgeschlagen.",
    storageFull:
      "Telefonspeicher voll. Letzte Änderungen nicht gespeichert. Erstelle in den Einstellungen eine Sicherung.",
    sharePet: "Mit Familie teilen",
    stopSharingPet: "Freigabe beenden",
    sharedByFamily: "Von einem Familienmitglied geteilt",
    sharePetDescription:
      "Tierprofil, Erinnerungen und Pflegeeinträge werden geteilt. Dateiinhalte bleiben auf diesem Telefon.",
    petShared: "Tierprofil und Pflegeeinträge werden jetzt geteilt.",
    petUnshared: "Tierprofil wird nicht mehr geteilt.",
    petShareError: "Freigabe konnte nicht geändert werden. Versuche es erneut.",
  },
  nl: {
    showPw: "Wachtwoord tonen",
    hidePw: "Wachtwoord verbergen",
    forgot: "Wachtwoord vergeten?",
    needEmail: "Vul je e-mailadres in en tik opnieuw.",
    resetSent:
      "Als dit account bestaat, is er een link om je wachtwoord te herstellen naar je e-mailadres gestuurd.",
    newPwTitle: "Nieuw wachtwoord",
    newPwBody: "Voer een nieuw wachtwoord voor je account in.",
    newPw: "Nieuw wachtwoord",
    savePw: "Wachtwoord opslaan",
    pwSaved: "Wachtwoord gewijzigd.",
    banner: "Nieuw wachtwoord instellen",
    deleteBtn: "Account verwijderen",
    deleteTitle: "Account verwijderen?",
    deleteBody:
      "Je account en alle cloudgegevens worden definitief verwijderd. Gegevens op deze telefoon blijven staan tot je ze of de app verwijdert.",
    deleteFamilyNote:
      " Je hebt de gezinsgroep gemaakt. Het volgende lid neemt het beheer over en behoudt de gedeelde gegevens.",
    deleteConfirm: "Verwijderen",
    deleted: "Account verwijderd.",
    deleteFail: "Account verwijderen mislukt.",
    backupTitle: "Reservekopie",
    backupBody:
      "Je gegevens staan op deze telefoon en ook in de cloud als je bent ingelogd. Bewaar een kopie in een bestand voor als je de telefoon kwijtraakt of de app verwijdert.",
    exportBtn: "Kopie opslaan in bestand",
    importBtn: "Herstellen uit bestand",
    importQTitle: "Gegevens herstellen?",
    importQBody: "De gegevens op dit apparaat worden vervangen door die uit het bestand.",
    importQConfirm: "Herstellen",
    imported: "Gegevens hersteld.",
    importBad: "Ongeldige reservekopie van Ķepatiņa.",
    exportFail: "Reservekopie maken mislukt.",
    storageFull:
      "Telefoongeheugen vol. Laatste wijzigingen niet opgeslagen. Maak een reservekopie via Instellingen.",
    sharePet: "Delen met gezin",
    stopSharingPet: "Delen stoppen",
    sharedByFamily: "Gedeeld door een gezinslid",
    sharePetDescription:
      "Je deelt het dierprofiel, herinneringen en verzorgingsgegevens. De inhoud van bestanden blijft op deze telefoon.",
    petShared: "Dierprofiel en verzorgingsgegevens worden nu gedeeld.",
    petUnshared: "Dierprofiel wordt niet meer gedeeld.",
    petShareError: "Delen kon niet worden gewijzigd. Probeer het opnieuw.",
  },
  pl: {
    showPw: "Pokaż hasło",
    hidePw: "Ukryj hasło",
    forgot: "Nie pamiętasz hasła?",
    needEmail: "Wpisz adres e-mail i naciśnij ponownie.",
    resetSent: "Jeśli konto istnieje, wysłaliśmy e-mail z linkiem do zmiany hasła.",
    newPwTitle: "Nowe hasło",
    newPwBody: "Wpisz nowe hasło do konta.",
    newPw: "Nowe hasło",
    savePw: "Zapisz hasło",
    pwSaved: "Hasło zmienione.",
    banner: "Ustaw nowe hasło",
    deleteBtn: "Usuń konto",
    deleteTitle: "Usunąć konto?",
    deleteBody:
      "Konto i wszystkie dane w chmurze zostaną trwale usunięte. Dane na telefonie pozostaną do czasu ich usunięcia lub odinstalowania aplikacji.",
    deleteFamilyNote:
      " To Ty masz rolę założyciela grupy rodzinnej. Kolejna osoba przejmie zarządzanie i zachowa wspólne dane.",
    deleteConfirm: "Usuń",
    deleted: "Konto usunięte.",
    deleteFail: "Nie udało się usunąć konta.",
    backupTitle: "Kopia zapasowa",
    backupBody:
      "Dane są na telefonie, a po zalogowaniu również w chmurze. Zapisz kopię w pliku, aby odzyskać dane po utracie telefonu lub usunięciu aplikacji.",
    exportBtn: "Zapisz kopię w pliku",
    importBtn: "Przywróć z pliku",
    importQTitle: "Przywrócić dane?",
    importQBody: "Dane na tym urządzeniu zostaną zastąpione danymi z pliku.",
    importQConfirm: "Przywróć",
    imported: "Przywrócono dane.",
    importBad: "Nieprawidłowy plik kopii zapasowej Ķepatiņa.",
    exportFail: "Nie udało się utworzyć kopii.",
    storageFull:
      "Pamięć telefonu jest pełna. Ostatnie zmiany nie zostały zapisane. Utwórz kopię w ustawieniach.",
    sharePet: "Udostępnij rodzinie",
    stopSharingPet: "Przestań udostępniać",
    sharedByFamily: "Udostępnione przez członka rodziny",
    sharePetDescription:
      "Rodzina zobaczy profil, przypomnienia i wpisy o opiece. Zawartość plików pozostanie na telefonie.",
    petShared: "Udostępniono profil i wpisy o opiece.",
    petUnshared: "Zakończono udostępnianie profilu.",
    petShareError: "Nie udało się zmienić udostępniania. Spróbuj ponownie.",
  },
  sv: {
    showPw: "Visa lösenord",
    hidePw: "Dölj lösenord",
    forgot: "Glömt lösenordet?",
    needEmail: "Ange din e-postadress och tryck igen.",
    resetSent: "Om kontot finns har vi mejlat en länk för att återställa lösenordet.",
    newPwTitle: "Nytt lösenord",
    newPwBody: "Ange ett nytt lösenord för ditt konto.",
    newPw: "Nytt lösenord",
    savePw: "Spara lösenord",
    pwSaved: "Lösenordet har ändrats.",
    banner: "Ange nytt lösenord",
    deleteBtn: "Ta bort konto",
    deleteTitle: "Ta bort kontot?",
    deleteBody:
      "Kontot och alla molndata raderas permanent. Uppgifterna på telefonen finns kvar tills du tar bort dem eller appen.",
    deleteFamilyNote:
      " Du skapade familjegruppen. Nästa medlem tar över och behåller delade uppgifter.",
    deleteConfirm: "Ta bort",
    deleted: "Kontot har tagits bort.",
    deleteFail: "Det gick inte att ta bort kontot.",
    backupTitle: "Säkerhetskopia",
    backupBody:
      "Dina uppgifter finns på telefonen och även i molnet när du är inloggad. Spara en kopia i en fil för att kunna återställa allt om du tappar telefonen eller tar bort appen.",
    exportBtn: "Spara kopia i fil",
    importBtn: "Återställ från fil",
    importQTitle: "Återställa uppgifter?",
    importQBody: "Uppgifterna på enheten ersätts med uppgifterna i filen.",
    importQConfirm: "Återställ",
    imported: "Uppgifterna har återställts.",
    importBad: "Ogiltig säkerhetskopia för Ķepatiņa.",
    exportFail: "Det gick inte att skapa en säkerhetskopia.",
    storageFull:
      "Telefonens lagring är full. De senaste ändringarna sparades inte. Skapa en säkerhetskopia i inställningarna.",
    sharePet: "Dela med familjen",
    stopSharingPet: "Sluta dela",
    sharedByFamily: "Delat av en familjemedlem",
    sharePetDescription:
      "Djurets profil, påminnelser och skötselanteckningar delas. Filinnehållet stannar på telefonen.",
    petShared: "Profil och skötselanteckningar delas nu.",
    petUnshared: "Profilen delas inte längre.",
    petShareError: "Det gick inte att ändra delningen. Försök igen.",
  },
  fi: {
    showPw: "Näytä salasana",
    hidePw: "Piilota salasana",
    forgot: "Unohditko salasanan?",
    needEmail: "Kirjoita sähköpostiosoitteesi ja paina uudelleen.",
    resetSent: "Jos tili on olemassa, lähetimme salasanan palautuslinkin sähköpostitse.",
    newPwTitle: "Uusi salasana",
    newPwBody: "Anna tilillesi uusi salasana.",
    newPw: "Uusi salasana",
    savePw: "Tallenna salasana",
    pwSaved: "Salasana vaihdettu.",
    banner: "Aseta uusi salasana",
    deleteBtn: "Poista tili",
    deleteTitle: "Poistetaanko tili?",
    deleteBody:
      "Tili ja kaikki pilvitiedot poistetaan pysyvästi. Tiedot säilyvät puhelimessa, kunnes poistat ne tai sovelluksen.",
    deleteFamilyNote:
      " Loit perheryhmän. Seuraava jäsen ottaa ryhmän hallintaansa ja säilyttää jaetut tiedot.",
    deleteConfirm: "Poista",
    deleted: "Tili poistettu.",
    deleteFail: "Tilin poistaminen epäonnistui.",
    backupTitle: "Varmuuskopio",
    backupBody:
      "Tietosi ovat puhelimessa ja kirjautuneena myös pilvessä. Tallenna kopio tiedostoon, jotta voit palauttaa tiedot, jos puhelin katoaa tai poistat sovelluksen.",
    exportBtn: "Tallenna kopio tiedostoon",
    importBtn: "Palauta tiedostosta",
    importQTitle: "Palautetaanko tiedot?",
    importQBody: "Laitteen tiedot korvataan tiedoston tiedoilla.",
    importQConfirm: "Palauta",
    imported: "Tiedot palautettu.",
    importBad: "Virheellinen Ķepatiņa-varmuuskopio.",
    exportFail: "Varmuuskopiointi epäonnistui.",
    storageFull:
      "Puhelimen muisti on täynnä. Viimeisimpiä muutoksia ei tallennettu. Tee varmuuskopio asetuksissa.",
    sharePet: "Jaa perheen kanssa",
    stopSharingPet: "Lopeta jakaminen",
    sharedByFamily: "Perheenjäsenen jakama",
    sharePetDescription:
      "Lemmikin profiili, muistutukset ja hoitomerkinnät jaetaan. Tiedostojen sisältö jää puhelimeen.",
    petShared: "Profiili ja hoitomerkinnät on jaettu.",
    petUnshared: "Profiilin jakaminen lopetettu.",
    petShareError: "Jakamisen muuttaminen epäonnistui. Yritä uudelleen.",
  },
  lt: {
    showPw: "Rodyti slaptažodį",
    hidePw: "Slėpti slaptažodį",
    forgot: "Pamiršote slaptažodį?",
    needEmail: "Įveskite el. pašto adresą ir paspauskite dar kartą.",
    resetSent: "Jei paskyra yra, el. paštu išsiuntėme slaptažodžio keitimo nuorodą.",
    newPwTitle: "Naujas slaptažodis",
    newPwBody: "Įveskite naują paskyros slaptažodį.",
    newPw: "Naujas slaptažodis",
    savePw: "Išsaugoti slaptažodį",
    pwSaved: "Slaptažodis pakeistas.",
    banner: "Nustatyti naują slaptažodį",
    deleteBtn: "Ištrinti paskyrą",
    deleteTitle: "Ištrinti paskyrą?",
    deleteBody:
      "Paskyra ir visi debesijos duomenys bus negrįžtamai ištrinti. Duomenys telefone liks, kol juos ištrinsite arba pašalinsite programėlę.",
    deleteFamilyNote:
      " Sukūrėte šeimos grupę. Kitas narys perims valdymą ir išsaugos bendrus duomenis.",
    deleteConfirm: "Ištrinti",
    deleted: "Paskyra ištrinta.",
    deleteFail: "Nepavyko ištrinti paskyros.",
    backupTitle: "Atsarginė kopija",
    backupBody:
      "Duomenys saugomi telefone, o prisijungus ir debesijoje. Išsaugokite kopiją faile, kad galėtumėte atkurti duomenis praradę telefoną ar pašalinę programėlę.",
    exportBtn: "Išsaugoti kopiją faile",
    importBtn: "Atkurti iš failo",
    importQTitle: "Atkurti duomenis?",
    importQBody: "Šio įrenginio duomenys bus pakeisti failo duomenimis.",
    importQConfirm: "Atkurti",
    imported: "Duomenys atkurti.",
    importBad: "Netinkamas „Ķepatiņa“ atsarginės kopijos failas.",
    exportFail: "Nepavyko sukurti atsarginės kopijos.",
    storageFull:
      "Telefono atmintis pilna. Naujausi pakeitimai neišsaugoti. Nustatymuose sukurkite atsarginę kopiją.",
    sharePet: "Bendrinti su šeima",
    stopSharingPet: "Nebebendrinti",
    sharedByFamily: "Bendrina šeimos narys",
    sharePetDescription:
      "Bus bendrinamas augintinio profilis, priminimai ir priežiūros įrašai. Failų turinys liks telefone.",
    petShared: "Profilis ir priežiūros įrašai bendrinami.",
    petUnshared: "Profilis nebebendrinamas.",
    petShareError: "Nepavyko pakeisti bendrinimo. Bandykite dar kartą.",
  },
  et: {
    showPw: "Näita parooli",
    hidePw: "Peida parool",
    forgot: "Unustasid parooli?",
    needEmail: "Sisesta oma e-posti aadress ja vajuta uuesti.",
    resetSent: "Kui konto on olemas, saatsime parooli lähtestamise lingi e-postiga.",
    newPwTitle: "Uus parool",
    newPwBody: "Sisesta konto uus parool.",
    newPw: "Uus parool",
    savePw: "Salvesta parool",
    pwSaved: "Parool muudetud.",
    banner: "Määra uus parool",
    deleteBtn: "Kustuta konto",
    deleteTitle: "Kas kustutada konto?",
    deleteBody:
      "Konto ja kõik pilveandmed kustutatakse jäädavalt. Telefonis olevad andmed jäävad alles, kuni kustutad need või eemaldad rakenduse.",
    deleteFamilyNote:
      " Lõid peregrupi. Järgmine liige võtab haldamise üle ja säilitab jagatud andmed.",
    deleteConfirm: "Kustuta",
    deleted: "Konto kustutatud.",
    deleteFail: "Kontot ei saanud kustutada.",
    backupTitle: "Varukoopia",
    backupBody:
      "Andmed on telefonis ja sisselogituna ka pilves. Salvesta koopia faili, et saaksid andmed taastada telefoni kaotamise või rakenduse eemaldamise korral.",
    exportBtn: "Salvesta koopia faili",
    importBtn: "Taasta failist",
    importQTitle: "Kas taastada andmed?",
    importQBody: "Seadme andmed asendatakse failis olevate andmetega.",
    importQConfirm: "Taasta",
    imported: "Andmed taastatud.",
    importBad: "See ei ole kehtiv Ķepatiņa varukoopia.",
    exportFail: "Varukoopia loomine nurjus.",
    storageFull:
      "Telefoni mälu on täis. Viimased muudatused jäid salvestamata. Tee seadetes varukoopia.",
    sharePet: "Jaga perega",
    stopSharingPet: "Lõpeta jagamine",
    sharedByFamily: "Pereliikme jagatud",
    sharePetDescription:
      "Jagatakse lemmiku profiili, meeldetuletusi ja hoolduskirjeid. Failide sisu jääb telefoni.",
    petShared: "Profiil ja hoolduskirjed on jagatud.",
    petUnshared: "Profiili jagamine lõpetatud.",
    petShareError: "Jagamist ei saanud muuta. Proovi uuesti.",
  },
};

export function accountFor(settings: Parameters<typeof localeOf>[0]) {
  const code = localeOf(settings);
  return accountCopy[code === "en-US" || code === "en-GB" || code === "en-CA" ? "en" : code];
}
