import { navigationFor } from "@/lib/translations";
import { languages, type Locale, localeOf } from "@/lib/locales";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef } from "react";
import { toast } from "sonner";
import {
  Bell,
  BellOff,
  ChevronLeft,
  ChevronRight,
  Download,
  Moon,
  ShieldCheck,
  Sun,
  Upload,
} from "lucide-react";
import { Card, GhostButton, PageHeading, PrimaryButton, useConfirm } from "@/components/kit";
import { accountFor } from "@/lib/account-i18n";
import { isNative } from "@/lib/native/platform";
import { privacyDocs } from "@/lib/privacy-i18n";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function Option({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <GhostButton
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex flex-1 items-center justify-center gap-2 rounded-2xl border p-4 font-bold",
        active ? "border-primary bg-secondary text-primary" : "bg-background",
      )}
    >
      {children}
    </GhostButton>
  );
}

function LanguageCarousel() {
  const { settings, setLang } = useApp();
  const codes = Object.keys(languages) as Locale[];
  const current = localeOf(settings);
  const index = Math.max(0, codes.indexOf(current));
  const at = (shift: number) => codes[(index + shift + codes.length) % codes.length] ?? current;
  const touchX = useRef<number | null>(null);
  const arrow =
    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border bg-card text-primary hover:bg-secondary";

  return (
    <div className="space-y-3">
      <div
        className="flex items-center gap-3"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 40) setLang(at(dx < 0 ? 1 : -1));
        }}
      >
        <button
          type="button"
          className={arrow}
          aria-label={languages[at(-1)]}
          onClick={() => setLang(at(-1))}
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <div
          className="flex min-h-14 flex-1 items-center justify-between gap-3 rounded-2xl border border-primary bg-secondary px-4 py-2"
          aria-live="polite"
        >
          <span className="rounded-xl bg-primary px-2.5 py-1 text-sm font-bold uppercase text-primary-foreground">
            {current}
          </span>
          <span className="text-right text-lg font-bold text-primary">{languages[current]}</span>
        </div>
        <button
          type="button"
          className={arrow}
          aria-label={languages[at(1)]}
          onClick={() => setLang(at(1))}
        >
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {codes.map((code) => (
          <button
            key={code}
            type="button"
            aria-label={languages[code]}
            aria-current={code === current}
            onClick={() => setLang(code)}
            className="p-1"
          >
            <span
              className={cn(
                "block h-2 rounded-full transition-all",
                code === current ? "w-5 bg-primary" : "w-2 bg-muted-foreground/30",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function SettingsPage() {
  const { t, settings, setTheme, notif, enableNotifications, exportBackup, restoreBackup } =
    useApp();
  const c = accountFor(settings);
  const { ask, dialog } = useConfirm();
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingRaw = useRef("");

  const saveCopy = async () => {
    const json = exportBackup();
    const name = `kepatina-backup-${new Date().toISOString().slice(0, 10)}.json`;
    try {
      if (isNative()) {
        const { Filesystem, Directory, Encoding } = await import("@capacitor/filesystem");
        const file = await Filesystem.writeFile({
          path: name,
          data: json,
          directory: Directory.Cache,
          encoding: Encoding.UTF8,
        });
        const { Share } = await import("@capacitor/share");
        await Share.share({ title: name, url: file.uri, dialogTitle: name });
      } else {
        const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
    } catch (e) {
      if (/cancel/i.test(String((e as Error).message))) return;
      toast.error(c.exportFail);
    }
  };

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      pendingRaw.current = await file.text();
    } catch {
      toast.error(c.importBad);
      return;
    }
    ask(c.importQTitle, c.importQBody, c.importQConfirm, () => {
      if (restoreBackup(pendingRaw.current)) toast.success(c.imported);
      else toast.error(c.importBad);
      pendingRaw.current = "";
    });
  };

  return (
    <>
      <PageHeading back="/" title={t.settings} />
      <Card className="space-y-3">
        <h2 className="flex items-center gap-2 font-semibold">
          {notif === "granted" ? (
            <Bell className="h-5 w-5 text-primary" />
          ) : (
            <BellOff className="h-5 w-5 text-muted-foreground" />
          )}
          {t.notifTitle}
        </h2>
        <p className="text-sm text-muted-foreground">
          {notif === "granted"
            ? t.notifOn
            : notif === "denied"
              ? t.notifDenied
              : notif === "unsupported"
                ? t.notifUnsupported
                : t.notifOff}
        </p>
        {notif !== "granted" && notif !== "unsupported" && (
          <PrimaryButton onClick={() => void enableNotifications()}>{t.notifEnable}</PrimaryButton>
        )}
      </Card>
      <Card className="space-y-3">
        <h2 className="font-semibold">{t.appearance}</h2>
        <div className="flex gap-3">
          <Option active={settings.theme === "light"} onClick={() => setTheme("light")}>
            <Sun className="h-5 w-5" /> {t.light}
          </Option>
          <Option active={settings.theme === "dark"} onClick={() => setTheme("dark")}>
            <Moon className="h-5 w-5" /> {t.dark}
          </Option>
        </div>
      </Card>
      <Card className="space-y-3">
        <h2 className="font-semibold">{t.language}</h2>
        <LanguageCarousel />
      </Card>
      <Card className="space-y-3">
        <h2 className="font-semibold">{c.backupTitle}</h2>
        <p className="text-sm text-muted-foreground">{c.backupBody}</p>
        <div className="grid gap-3">
          <PrimaryButton onClick={() => void saveCopy()}>
            <Download className="h-4 w-4" /> {c.exportBtn}
          </PrimaryButton>
          <GhostButton onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> {c.importBtn}
          </GhostButton>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              void pickFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
      </Card>
      <Link
        to="/privacy"
        className="flex items-center gap-2 rounded-3xl border bg-card p-4 font-bold shadow-soft"
      >
        <ShieldCheck className="h-5 w-5 text-primary" />{" "}
        {navigationFor(localeOf(settings))?.privacy ?? privacyDocs[settings.lang].linkLabel}
      </Link>
      {dialog}
    </>
  );
}
