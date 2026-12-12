import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { languages, type Locale } from "@/lib/locales";

export const flags: Record<Locale, string> = {
  lv: "🇱🇻",
  en: "🇬🇧",
  ru: "🇷🇺",
  fr: "🇫🇷",
  lt: "🇱🇹",
  et: "🇪🇪",
  "en-GB": "🇬🇧",
  de: "🇩🇪",
  nl: "🇳🇱",
  pl: "🇵🇱",
  "en-CA": "🇨🇦",
  "en-US": "🇺🇸",
  sv: "🇸🇪",
  fi: "🇫🇮",
};
const options = Object.keys(languages) as Locale[];
export function LanguageCarousel({
  value,
  onChange,
  label,
}: {
  value: Locale;
  onChange: (code: Locale) => void;
  label: string;
}) {
  const start = useRef<[number, number] | null>(null);
  const index = options.indexOf(value);
  const at = (d: number) => options[(index + d + options.length) % options.length]!;
  const arrow = (delta: number) => {
    const Icon = delta < 0 ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-primary focus-visible:ring-2"
        aria-label={label + " · " + languages[at(delta)]}
        onClick={() => onChange(at(delta))}
      >
        <Icon aria-hidden="true" />
      </button>
    );
  };
  return (
    <div
      role="group"
      aria-label={label}
      translate="no"
      className="touch-pan-y space-y-3"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          onChange(at(e.key === "ArrowLeft" ? -1 : 1));
        }
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = t && e.touches.length === 1 ? [t.clientX, t.clientY] : null;
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        const t = e.changedTouches[0],
          s = start.current;
        start.current = null;
        if (!t || !s) return;
        const x = t.clientX - s[0];
        if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(t.clientY - s[1]) * 1.5)
          onChange(at(x < 0 ? 1 : -1));
      }}
    >
      <div
        aria-live="polite"
        aria-atomic="true"
        className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border bg-background px-4 py-2"
      >
        <strong lang={value} className="min-w-0 text-xl [overflow-wrap:anywhere]">
          {languages[value]}
        </strong>
        <span aria-hidden="true" className="text-3xl">
          {flags[value]}
        </span>
      </div>
      <div className="flex items-center justify-between">
        {arrow(-1)}
        <span className="font-semibold tabular-nums">
          {index + 1} / {options.length}
        </span>
        {arrow(1)}
      </div>
    </div>
  );
}
