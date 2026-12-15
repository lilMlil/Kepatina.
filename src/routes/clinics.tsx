import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, ExternalLink } from "lucide-react";
import { PageHeading } from "@/components/kit";
import { useApp } from "@/lib/store";
import { copyFor } from "@/lib/smart";
import { clinicLinks, titles } from "@/lib/discover";

export const Route = createFileRoute("/clinics")({ component: Clinics });
function Clinics() {
  const {
    settings: { lang },
  } = useApp();
  const l = copyFor(lang),
    title = titles[lang][0];
  const [value, setValue] = useState(""),
    [place, setPlace] = useState<string | null>(null);
  const { map, external } = clinicLinks(place ?? "", lang);
  return (
    <>
      <PageHeading back="/" title={title} />
      <form
        className="space-y-4 rounded-3xl border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setPlace(value.trim());
        }}
      >
        <label className="block font-bold">
          {l(
            "Город, район или адрес",
            "Pilsēta, rajons vai adrese",
            "City, area or address",
            "Ville, quartier ou adresse",
          )}
          <input
            className="mt-2 w-full rounded-xl border bg-background p-3"
            type="search"
            maxLength={150}
            placeholder="Rīga, Centrs"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setPlace(null);
            }}
          />
        </label>
        <p className="text-sm">
          {l(
            "Поиск передаёт запрос Google Maps. Для поиска рядом оставьте поле пустым.",
            "Meklējot vaicājums tiek nosūtīts Google Maps. Lai meklētu tuvumā, atstāj lauku tukšu.",
            "Search sends your query to Google Maps. Leave blank for nearby results.",
            "La recherche envoie votre requête à Google Maps. Laissez vide pour chercher à proximité.",
          )}
        </p>
        <button className="flex items-center gap-2 rounded-xl bg-primary px-4 py-3 font-bold text-primary-foreground">
          <MapPin size={20} />
          {l("Показать клиники", "Rādīt klīnikas", "Show clinics", "Afficher les cliniques")}
        </button>
      </form>
      {place !== null && (
        <section className="space-y-3">
          <a
            href={external}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 font-bold text-primary underline"
          >
            {l(
              "Открыть в Google Maps",
              "Atvērt Google Maps",
              "Open in Google Maps",
              "Ouvrir dans Google Maps",
            )}
            <ExternalLink size={18} />
          </a>
          <iframe
            title={title}
            src={map}
            referrerPolicy="no-referrer"
            className="h-[52vh] min-h-72 w-full rounded-3xl border"
            allowFullScreen
          />
          <p>
            {l(
              "Перед поездкой уточните часы работы и возможность приёма по телефону.",
              "Pirms brauciena piezvani un precizē darba laiku un pieņemšanu.",
              "Call ahead to confirm hours and availability.",
              "Appelez avant le départ pour vérifier les horaires et les disponibilités.",
            )}
          </p>
        </section>
      )}
    </>
  );
}
