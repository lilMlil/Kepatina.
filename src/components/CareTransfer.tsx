import {localCopy} from "@/lib/translation";
import { courseEnd, isFinished } from "@/lib/meds";
import { useState } from "react";
import { Share } from "@capacitor/share";
import { useApp } from "@/lib/store";

const labels = {
  ru: [
    "Передать уход",
    "Период ухода",
    "Кормление",
    "Прогулки, аллергии и особенности",
    "Добавить лекарства",
    "Добавить телефоны",
    "Поделиться",
    "Скопировать",
    "Скопировано",
    "Выделите и скопируйте текст вручную",
  ],
  lv: [
    "Uzticēt aprūpi",
    "Aprūpes periods",
    "Barošana",
    "Pastaigas, alerģijas un īpatnības",
    "Pievienot zāles",
    "Pievienot tālruņus",
    "Kopīgot",
    "Kopēt",
    "Nokopēts",
    "Iezīmējiet un kopējiet tekstu manuāli",
  ],
  en: [
    "Hand over care",
    "Care period",
    "Feeding",
    "Walks, allergies and special needs",
    "Include medicines",
    "Include phone numbers",
    "Share",
    "Copy",
    "Copied",
    "Select and copy the text manually",
  ],
  fr: [
    "Confier la garde",
    "Période",
    "Repas",
    "Sorties, allergies et besoins",
    "Inclure les médicaments",
    "Inclure les téléphones",
    "Partager",
    "Copier",
    "Copié",
    "Sélectionnez et copiez le texte manuellement",
  ],
} as const;
export function CareTransfer() {
  const { selectedPet, pets, meds, settings, owner, t } = useApp();
  const pet = selectedPet ?? pets[0];
  const l = localCopy(labels[settings.lang],settings.lang);
  const [fields, setFields] = useState(["", "", ""]);
  const [contacts, setContacts] = useState(false);
  const [drugs, setDrugs] = useState(false);
  const [status, setStatus] = useState("");
  if (!pet) return null;
  const courses = (meds ?? [])
    .filter((m) => m.petId === pet.id)
    .map((m) => {
      return isFinished(m)
        ? null
        : `${m.name} · ${m.dose} · ${m.times.join(", ")} (${m.startDate} – ${courseEnd(m)})`;
    })
    .filter(Boolean);
  const text = [
    pet.name,
    ...fields.map((v, i) => v.trim() && l[i + 1] + ": " + v.trim()),
    drugs && courses.length && [t.medsTitle, ...courses].join("\n"),
    contacts && owner.phone && [owner.name, owner.phone].join(" "),
    contacts && pet.vetPhone && [t.medVet, pet.vetName, pet.vetPhone].join(" "),
  ]
    .filter(Boolean)
    .join("\n");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(l[8]);
    } catch {
      setStatus(l[9]);
    }
  }
  return (
    <details className="rounded-3xl border bg-card p-4" onChange={() => setStatus("")}>
      <summary className="cursor-pointer font-bold text-primary">
        {l[0]} · {pet.name}
      </summary>
      {fields.map((v, i) => (
        <label key={i} className="mt-3 block">
          {l[i + 1]}
          <textarea
            className="block w-full rounded-xl border bg-background p-2"
            rows={2}
            value={v}
            onChange={(e) => setFields(fields.map((x, j) => (j === i ? e.target.value : x)))}
          />
        </label>
      ))}
      {!!courses.length && (
        <label className="block py-2">
          <input type="checkbox" checked={drugs} onChange={(e) => setDrugs(e.target.checked)} />{" "}
          {l[4]}
        </label>
      )}
      {(owner.phone || pet.vetPhone) && (
        <label className="block py-2">
          <input
            type="checkbox"
            checked={contacts}
            onChange={(e) => setContacts(e.target.checked)}
          />{" "}
          {l[5]}
        </label>
      )}
      <p className="my-3 select-text whitespace-pre-wrap break-words rounded-xl bg-muted p-3">
        {text}
      </p>
      <button
        className="rounded-xl bg-primary p-3 text-primary-foreground"
        onClick={async () => {
          try {
            if ((await Share.canShare()).value) await Share.share({ text });
            else await copy();
          } catch {
            setStatus(l[9]);
          }
        }}
      >
        {l[6]}
      </button>
      <button className="p-3 font-bold" onClick={copy}>
        {l[7]}
      </button>
      <p role="status">{status}</p>
    </details>
  );
}
