import { useState } from "react";
import { copyFor, parseReport, readPhoto, summary, validCode } from "@/lib/smart";
import { useApp } from "@/lib/store";
import { parseExpenseAmount } from "@/lib/expenses";
import type { Pet } from "@/lib/reminders";
export const box =
  "space-y-3 rounded-3xl border bg-card p-4 [&_summary]:cursor-pointer [&_summary]:font-bold [&_summary]:text-primary [&_button]:rounded-xl [&_button]:bg-secondary [&_button]:p-3 [&_button]:font-semibold [&_input]:rounded-xl [&_input]:border [&_input]:bg-background [&_input]:p-2 [&_input]:max-w-full";
export function Spending({
  month,
  filter,
  money,
}: {
  month: string;
  filter: string;
  money: (c: number) => string;
}) {
  const { settings, expenses = [], user, owner, setOwner } = useApp();
  const l = copyFor(settings.lang);
  const key = "kepatina/budget/" + (user?.id || "local") + "/" + filter;
  const [oldBudget] = useState(() => {
    try {
      return localStorage.getItem(key) || "";
    } catch {
      return "";
    }
  });
  const budget=owner.budgets?.[filter]??oldBudget;
  const max = parseExpenseAmount(budget);
  const { last, total, forecast, delta } = summary(
    expenses.filter((e) => !filter || e.petId === filter),
    month,
  );
  return (
    <details className={box}>
      <summary>
        {l("Анализ расходов", "Izdevumu analīze", "Spending insights", "Analyse des dépenses")}
      </summary>
      <p>
        {l("Предыдущий месяц", "Iepriekšējais mēnesis", "Previous month", "Mois précédent")} ·{" "}
        {money(last)} {delta !== null && " (" + (delta > 0 ? "+" : "") + delta + "%)"}
      </p>
      {forecast !== null && (
        <p>
          {l(
            "Прогноз по среднему за день",
            "Prognoze pēc dienas vidējā",
            "Month estimate by daily average",
            "Estimation selon la moyenne quotidienne",
          )}{" "}
          · {money(forecast)}
        </p>
      )}
      <label>
        {l(
          "Бюджет на месяц",
          "Mēneša budžets",
          "Monthly budget",
          "Budget mensuel",
        )}{" "}
        (€)
        <input
          inputMode="decimal"
          value={budget}
          onChange={(e) => {
            setOwner({budgets:{...owner.budgets,[filter]:e.target.value}});
            try {
              localStorage.setItem(key, e.target.value);
            } catch {}
          }}
        />
      </label>
      {max != null && max > 0 && (
        <div>
          <progress className="w-full" max={max} value={total} />
          <p className={total > max ? "text-danger" : ""}>
            {total > max
              ? l("Превышение", "Pārsniegums", "Over budget", "Dépassement")
              : l("Осталось", "Atlikums", "Remaining", "Reste")}{" "}
            · {money(Math.abs(max - total))}
          </p>
        </div>
      )}
    </details>
  );
}
export function Report({
  file,
  apply,
}: {
  file: File;
  apply: (v: ReturnType<typeof parseReport>) => void;
}) {
  const { settings } = useApp(),
    l = copyFor(settings.lang);
  const [raw, set] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const result = parseReport(raw);
  return (
    <div className={box}>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          wait(true);
          fail(false);
          try {
            const text = await readPhoto(
              file,
              { ru: "rus", en: "eng", fr: "fra", lv: "lav" }[settings.lang],
            );
            set(text);
            fail(!text);
          } catch {
            fail(true);
          } finally {
            wait(false);
          }
        }}
      >
        {busy
          ? "…"
          : l(
              "Распознать фото документа",
              "Nolasīt dokumenta foto",
              "Read document photo",
              "Lire la photo du document",
            )}
      </button>
      {error && (
        <p role="alert">
          {l(
            "Не удалось прочитать фото",
            "Neizdevās nolasīt foto",
            "Cannot read image",
            "Photo illisible",
          )}
        </p>
      )}
      {raw && (
        <>
          <textarea
            className="w-full bg-background"
            aria-label="OCR"
            value={raw}
            onChange={(e) => set(e.target.value)}
          />
          <p>
            {result.title} · {result.date} {result.vaccine ? "💉" : ""}
          </p>
          <button type="button" onClick={() => apply(result)}>
            {l(
              "Проверено, заполнить поля",
              "Pārbaudīts, aizpildīt",
              "Reviewed, fill fields",
              "Vérifié, remplir",
            )}
          </button>
        </>
      )}
    </div>
  );
}
type Detector = new () => { detect: (image: ImageBitmap) => Promise<{ rawValue: string }[]> };
async function scan(file: File) {
  const Detector = (window as Window & { BarcodeDetector?: Detector }).BarcodeDetector;
  if (Detector) {
    try {
      const image = await createImageBitmap(file);
      try {
        const hit = (await new Detector().detect(image)).find((v) => validCode(v.rawValue));
        if (hit) return hit.rawValue;
      } finally {
        image.close();
      }
    } catch {
      /* try printed digits */
    }
  }
  const raw = await readPhoto(file, "eng");
  return (
    raw
      .split("\n")
      .map((s) => s.replace(/\D/g, ""))
      .find(validCode) || ""
  );
}
export function Barcode({ pet, fill }: { pet: Pet; fill: (s: string, g: string) => void }) {
  const { settings, updatePet } = useApp(),
    l = copyFor(settings.lang);
  const [code, set] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const [name, N] = useState(""),
    [grams, G] = useState("");
  const known = pet.products?.[code];
  function change(value: string) {
    set(value);
    N(pet.products?.[value]?.name || "");
    G(String(pet.products?.[value]?.grams || ""));
  }
  return (
    <details className={box}>
      <summary>
        {l("Штрихкод корма", "Barības svītrkods", "Food barcode", "Code-barres alimentaire")}
      </summary>
      <label>
        {l("Фото штрихкода", "Svītrkoda foto", "Barcode photo", "Photo du code-barres")}
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            wait(true);
            fail(false);
            change("");
            try {
              const hit = await scan(file);
              change(hit);
              fail(!hit);
            } catch {
              fail(true);
            } finally {
              wait(false);
            }
          }}
        />
      </label>
      {busy
        ? "…"
        : error && (
            <p>
              {l(
                "Введите цифры вручную",
                "Ievadiet ciparus",
                "Enter digits manually",
                "Saisir les chiffres",
              )}
            </p>
          )}
      <label>
        EAN / UPC{" "}
        <input
          disabled={busy}
          inputMode="numeric"
          value={code}
          onChange={(e) => change(e.target.value.replace(/\s/g, ""))}
        />
      </label>
      {code && !validCode(code) && (
        <p role="alert">
          {l("Проверьте код", "Pārbaudiet kodu", "Check code", "Vérifiez le code")}
        </p>
      )}
      {validCode(code) && (
        <>
          {!known && (
            <p>
              {l(
                "Новый товар для этого питомца",
                "Jauns produkts šim mīlulim",
                "New product for this pet",
                "Nouveau produit pour cet animal",
              )}
            </p>
          )}
          <label>
            {l("Название", "Nosaukums", "Name", "Nom")}{" "}
            <input value={name} onChange={(e) => N(e.target.value)} />
          </label>
          <label>
            g <input type="number" value={grams} onChange={(e) => G(e.target.value)} />
          </label>
          <button
            type="button"
            disabled={!name.trim() || !(Number(grams) > 0 && Number.isFinite(+grams))}
            onClick={() => {
              updatePet(pet.id, {
                products: { ...pet.products, [code]: { name: name.trim(), grams: +grams } },
              });
              fill(name, grams);
            }}
          >
            {l("Заполнить запасы", "Aizpildīt krājumus", "Fill stock form", "Remplir le stock")}
          </button>
        </>
      )}
    </details>
  );
}
