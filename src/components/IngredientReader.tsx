import {localCopy} from "@/lib/translation";
import { useState, useRef } from "react";
import { useApp } from "@/lib/store";
const labels = {
  ru: [
    "Сканировать состав",
    "Сфотографировать",
    "Выбрать фото",
    "Проверьте текст или введите состав вручную",
    "Совпадений нет",
    "Справочник неполный. Ошибки распознавания возможны. Отсутствие совпадений не гарантирует безопасность.",
    "Не удалось прочитать фото",
    "Распознавание",
  ],
  lv: [
    "Skenēt sastāvu",
    "Fotografēt",
    "Izvēlēties foto",
    "Pārbaudi tekstu vai ievadi sastāvu",
    "Sakritību nav",
    "Dati ir nepilnīgi. Atpazīšanā iespējamas kļūdas. Sakritību trūkums negarantē drošību.",
    "Neizdevās nolasīt foto",
    "Atpazīšana",
  ],
  en: [
    "Scan ingredients",
    "Take photo",
    "Choose photo",
    "Review text or enter ingredients",
    "No matches",
    "The database is incomplete and recognition can fail. No matches does not mean safe.",
    "Unable to read photo",
    "Recognizing",
  ],
  fr: [
    "Scanner les ingrédients",
    "Photographier",
    "Choisir une photo",
    "Vérifiez ou saisissez la composition",
    "Aucune correspondance",
    "Base incomplète et erreurs de lecture possibles. Aucun résultat ne garantit la sécurité.",
    "Photo illisible",
    "Lecture",
  ],
} as const;
export function IngredientReader({
  find,
}: {
  find: (text: string) => { name: string; status: string; notes: string }[];
}) {
  const { settings, t } = useApp();
  const l = localCopy(labels[settings.lang],settings.lang);
  const [lang, setLang] = useState({ en: "eng", lv: "lav", ru: "rus", fr: "fra" }[settings.lang]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const camera = useRef<HTMLInputElement>(null),
    file = useRef<HTMLInputElement>(null);
  async function read(input: HTMLInputElement) {
    const image = input.files?.[0];
    input.value = "";
    if (!image) return;
    setValue("");
    setBusy(true);
    setError(false);
    try {
      const { createWorker } = await import("tesseract.js");
      const root = new URL("ocr/", document.baseURI).href;
      const worker = await createWorker(lang, 1, {
        workerPath: root + "worker.min.js",
        corePath: root + "tesseract-core-lstm.wasm.js",
        langPath: root.slice(0, -1),
        workerBlobURL: false,
        errorHandler: () => setError(true),
      });
      try {
        const { data } = await worker.recognize(image);
        if (!data.text.trim()) throw Error();
        setValue(data.text.trim());
      } finally {
        await worker.terminate();
      }
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  const hits = value.trim() ? find(value) : [];
  return (
    <details className="space-y-3 rounded-3xl border bg-card p-4">
      <summary className="cursor-pointer font-bold text-primary">{l[0]}</summary>
      <label>
        {l[7]}{" "}
        <select
          disabled={busy}
          className="rounded-xl border bg-background p-2"
          value={lang}
          onChange={(e) => setLang(e.target.value)}
        >
          <option value="lav">Latviešu</option>
          <option value="eng">English</option>
          <option value="rus">Русский</option>
          <option value="fra">Français</option>
        </select>
      </label>
      <input
        hidden
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => void read(e.target)}
      />
      <input hidden ref={file} type="file" accept="image/*" onChange={(e) => void read(e.target)} />
      <div className="flex flex-wrap gap-2">
        {[camera, file].map((r, i) => (
          <button
            key={i}
            className="rounded-xl bg-secondary p-3 font-bold"
            disabled={busy}
            onClick={() => r.current?.click()}
          >
            {l[i + 1]}
          </button>
        ))}
      </div>
      <p role="status">{error ? l[6] : busy ? l[7] + "…" : ""}</p>
      <label className="block">
        {l[3]}
        <textarea
          rows={4}
          disabled={busy}
          className="block w-full rounded-xl border bg-background p-3"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <p className="rounded-xl bg-warn-soft p-3 text-warn">{l[5]}</p>
      {value.trim() && !hits.length && <p>{l[4]}</p>}
      {hits.map((h, i) => (
        <div key={i} className="border-t pt-2">
          <strong>
            {h.name} ·{" "}
            {h.status === "Bīstami"
              ? t.statusDanger
              : h.status === "Uzmanīgi"
                ? t.statusCaution
                : t.statusSafe}
          </strong>
          <p>{h.notes}</p>
        </div>
      ))}
    </details>
  );
}
