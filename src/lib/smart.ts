import {localCopy} from "./translation";
import type { Lang } from "./i18n";
import { expenseTotal, type Expense } from "./expenses";
import { localDate } from "./meds";

export const copyFor = (lang: Lang) => (ru: string, lv: string, en: string, fr: string) =>
  localCopy(({ ru, lv, en, fr })[lang],lang);

export function summary(rows: Expense[], month: string, now = new Date()) {
  const start = new Date(month + "-01T12:00");
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
  const previous = localDate(new Date(start.getFullYear(), start.getMonth() - 1, 1)).slice(0, 7);
  const current = rows.filter((e) => e.date.startsWith(month));
  const total = expenseTotal(current);
  const last = expenseTotal(rows.filter((e) => e.date.startsWith(previous)));
  const today = localDate(now);
  const forecast =
    month === today.slice(0, 7) && current.length
      ? Math.max(
          total,
          Math.round(
            (expenseTotal(current.filter((e) => e.date <= today)) * end.getDate()) / now.getDate(),
          ),
        )
      : null;
  return { last, total, forecast, delta: last ? Math.round(((total - last) * 100) / last) : null };
}
export function parseReport(raw: string) {
  const lines = raw
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  const parts = raw.match(
    /\b(?:(20\d\d)[.\/-](\d\d?)[.\/-](\d\d?)|(\d\d?)[.\/-](\d\d?)[.\/-](20\d\d))\b/,
  );
  const candidate = parts
    ? [parts[1] || parts[6], parts[2] || parts[5], parts[3] || parts[4]]
        .map((x) => x!.padStart(2, "0"))
        .join("-")
    : "";
  const date =
    candidate && localDate(new Date(candidate + "T12:00")) === candidate ? candidate : "";
  const clinic = lines.find((x) => /клиник|klīnik|clinic|clinique/iu.test(x));
  const procedure = lines.find((x) =>
    /процедур|procedūr|procedure|traitement|vaccin|vakcin|привив|вакцин/iu.test(x),
  );
  return {
    date,
    title: ([...new Set([clinic, procedure].filter(Boolean))].join(" · ") || lines[0] || "").slice(
      0,
      100,
    ),
    vaccine: /vaccin|vakcin|привив|вакцин/iu.test(raw),
  };
}
export function validCode(s: string) {
  return (
    /^(?:\d{8}|\d{12,14})$/.test(s) &&
    !/^0+$/.test(s) &&
    [...s].reverse().reduce((a, d, i) => a + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0
  );
}
export async function readPhoto(image: File, lang: string) {
  const { createWorker } = await import("tesseract.js");
  const root = new URL("ocr/", document.baseURI).href;
  const worker = await createWorker(lang, 1, {
    workerPath: root + "worker.min.js",
    corePath: root + "tesseract-core-lstm.wasm.js",
    langPath: root.slice(0, -1),
    workerBlobURL: false,
  });
  try {
    return (await worker.recognize(image)).data.text.trim();
  } finally {
    await worker.terminate();
  }
}
