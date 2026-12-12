import { translationStatus, retryLanguage, useTranslationVersion } from "@/lib/translation";
import { settingsCopy } from "@/lib/settings-copy";
import type { Locale } from "@/lib/locales";
export function TranslationStatus({ code }: { code: Locale }) {
  useTranslationVersion();
  const status = translationStatus(),
    c = settingsCopy(code);
  if (status === "idle" || !c.loading) return null;
  return (
    <aside className="mx-5 mb-2 text-sm text-muted-foreground" role="status">
      {status === "loading" ? (
        c.loading
      ) : status === "partial" ? (
        <>
          {c.partial}{" "}
          <button type="button" className="min-h-11 font-bold underline" onClick={retryLanguage}>
            {c.retry}
          </button>
        </>
      ) : (
        <span lang="en">Translated by Google</span>
      )}
    </aside>
  );
}
