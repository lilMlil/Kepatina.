import { useRef, useState } from "react";
import { assemblePdf, type PdfPageImage } from "@/lib/print";
import { useApp } from "@/lib/store";
const labels = {
  ru: [
    "Сканировать в PDF",
    "Ещё страница",
    "Удалить последнюю",
    "Создать PDF",
    "Не удалось обработать фото",
  ],
  lv: [
    "Skenēt PDF formātā",
    "Vēl viena lapa",
    "Dzēst pēdējo",
    "Izveidot PDF",
    "Neizdevās apstrādāt attēlu",
  ],
  en: ["Scan to PDF", "Add page", "Remove last", "Create PDF", "Could not process photo"],
  fr: [
    "Numériser en PDF",
    "Ajouter une page",
    "Retirer la dernière",
    "Créer le PDF",
    "Échec du traitement",
  ],
} as const;
async function scan(file: File) {
  const image = await createImageBitmap(file);
  try {
    const c = document.createElement("canvas");
    const k = Math.min(1, 2000 / Math.max(image.width, image.height));
    c.width = Math.max(1, Math.round(image.width * k));
    c.height = Math.max(1, Math.round(image.height * k));
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.filter = "grayscale(100%) contrast(125%)";
    ctx.drawImage(image, 0, 0, c.width, c.height);
    const preview = c.toDataURL("image/jpeg", 0.88);
    const jpeg = Uint8Array.from(atob(preview.split(",")[1]!), (x) => x.charCodeAt(0));
    return { width: c.width, height: c.height, jpeg, preview };
  } finally {
    image.close();
  }
}
export function ScanDocument({ pick }: { pick: (file: File) => void }) {
  const l = labels[useApp().settings.lang];
  const input = useRef<HTMLInputElement>(null);
  const [pages, setPages] = useState<(PdfPageImage & { preview: string })[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return (
    <div className="space-y-2">
      <input
        hidden
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          setError(false);
          try {
            const p = await scan(f);
            setPages((old) => [...old, p]);
          } catch {
            setError(true);
          } finally {
            setBusy(false);
          }
        }}
      />
      {pages.length < 12 && (
        <button
          type="button"
          className="w-full rounded-xl border p-3 font-bold text-primary"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? "…" : pages.length ? l[1] : l[0]}
        </button>
      )}
      {error && <p role="alert">{l[4]}</p>}
      {!!pages.length && (
        <>
          <div className="flex gap-2 overflow-auto">
            {pages.map((p, i) => (
              <img key={i} src={p.preview} className="h-40" alt={String(i + 1)} />
            ))}
          </div>
          <button
            type="button"
            disabled={busy}
            className="p-3"
            onClick={() => setPages(pages.slice(0, -1))}
          >
            {l[2]}
          </button>
          <button
            type="button"
            disabled={busy}
            className="rounded-xl bg-primary p-3 text-primary-foreground"
            onClick={() => {
              const name = "Scan-" + Date.now();
              pick(
                new File([assemblePdf(pages, name)], name + ".pdf", { type: "application/pdf" }),
              );
              setPages([]);
            }}
          >
            {l[3]} ({pages.length})
          </button>
        </>
      )}
    </div>
  );
}
