import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { finderCopy } from "@/lib/finder-copy";
import { useApp } from "@/lib/store";
import { box } from "./SmartTools";
import { localeOf, type Locale } from "@/lib/locales";
import type { Pet } from "@/lib/reminders";

type Tag = {
  id: string;
  pet: string;
  lost: boolean;
  scanned: string | null;
  reports: { at: string; text: string }[];
};
export function PrivateTag({ pet, change }: { pet: Pet; change: (id: string) => void }) {
  const { settings, user } = useApp(),
    l = finderCopy(localeOf(settings));
  const [tag, set] = useState<Tag | null>(null),
    [busy, B] = useState(false),
    [error, E] = useState(false);
  const lost = l("Потерялся", "Pazudis", "Lost", "Perdu");
  async function run(op: string) {
    B(true);
    E(false);
    try {
      const { data, error } = await supabase.rpc("manage_finder", { op, k: pet.id, n: pet.name });
      if (error) throw Error();
      const row = data as unknown as Tag | null;
      set(row);
      change(row?.id || "");
    } catch {
      E(true);
    } finally {
      B(false);
    }
  }
  if (!user) return null;
  const del = l(
    "Отключить этот QR навсегда",
    "Atspējot šo QR neatgriezeniski",
    "Disable this QR permanently",
    "Désactiver ce QR définitivement",
  );
  return (
    <div className={box}>
      <p>
        {l(
          "Публична только кличка и статус. Нужен интернет. Сообщения хранятся до очистки или отключения кода.",
          "Publisks tikai vārds un statuss. Vajadzīgs internets. Ziņas paliek līdz dzēšanai vai koda atslēgšanai.",
          "Only name and status are public. Internet required. Messages stay until cleared or disabled.",
          "Seuls le nom et le statut sont publics. Internet requis. Messages conservés jusqu’à suppression ou désactivation.",
        )}
      </p>
      <button disabled={busy} onClick={() => run(tag ? "read" : "create")}>
        {tag
          ? l("Обновить сообщения", "Atjaunot ziņas", "Refresh messages", "Actualiser")
          : l(
              "Создать или открыть код",
              "Izveidot vai atvērt kodu",
              "Create or load code",
              "Créer ou ouvrir le code",
            )}
      </button>
      {error && (
        <p role="alert">
          {l(
            "Проверьте сеть и настройку сервера",
            "Pārbaudiet tīklu un serveri",
            "Check connection and server setup",
            "Vérifiez la connexion et le serveur",
          )}
        </p>
      )}
      {tag && (
        <>
          <p>
            {tag.pet} · {tag.lost ? lost : "✓"}
          </p>
          <button disabled={busy} onClick={() => run(tag.lost ? "home" : "lost")}>
            {tag.lost ? l("Уже дома", "Mājās", "Back home", "De retour") : lost}
          </button>
          {tag.scanned && (
            <p>
              {l("Последнее открытие", "Pēdējā skatīšana", "Last opened", "Dernière ouverture")} ·{" "}
              {new Date(tag.scanned).toLocaleString(localeOf(settings))}
            </p>
          )}
          {tag.reports.map((r) => (
            <p className="break-words border-t" key={r.at}>
              {new Date(r.at).toLocaleString(localeOf(settings))} · {r.text}
            </p>
          ))}
          <button disabled={busy} onClick={() => run("clear")}>
            {l("Очистить сообщения", "Dzēst ziņas", "Clear reports", "Effacer les messages")}
          </button>
          <button
            disabled={busy}
            onClick={() => {
              if (confirm(del + "?")) void run("delete");
            }}
          >
            {del}
          </button>
        </>
      )}
    </div>
  );
}
export function Finder({ token, lang }: { token: string; lang: Locale }) {
  const l = finderCopy(lang);
  const [pet, set] = useState<Pick<Tag, "pet" | "lost"> | null>(null),
    [text, T] = useState(""),
    [status, S] = useState("…");
  useEffect(() => {
    let active = true;
    void supabase.rpc("open_finder", { token }).then(({ data, error }) => {
      if (active) {
        set(data as unknown as Pick<Tag, "pet" | "lost">);
        S(!data || error ? "error" : "");
      }
    });
    return () => {
      active = false;
    };
  }, [token]);
  async function send() {
    S("…");
    const { data, error } = await supabase.rpc("open_finder", { token, message: text.trim() });
    if (error || !data) S("error");
    else {
      T("");
      S("ok");
    }
  }
  return (
    <div className={box}>
      {pet && (
        <>
          <h1 className="text-3xl">{pet.pet}</h1>
          {pet.lost && <strong>{l("Потерялся", "Pazudis", "Lost", "Perdu")}</strong>}
          <label>
            {l(
              "Сообщение владельцу. Укажите место и способ связи по желанию.",
              "Ziņa īpašniekam. Vieta un kontakts pēc izvēles.",
              "Message the owner. Location and contact details are optional.",
              "Message au propriétaire. Lieu et coordonnées facultatifs.",
            )}
            <textarea
              maxLength={400}
              className="w-full border bg-background p-3"
              value={text}
              onChange={(e) => T(e.target.value)}
            />
          </label>
          <button disabled={status === "…" || !text.trim()} onClick={send}>
            {l(
              "Я нашёл питомца · Отправить",
              "Atradu mīluli · Sūtīt",
              "Found this pet · Send",
              "Animal trouvé · Envoyer",
            )}
          </button>
        </>
      )}
      <p role="status">
        {status === "error"
          ? l(
              "Недоступно. Проверьте код или повторите через минуту.",
              "Pārbaudiet kodu vai mēģiniet pēc minūtes.",
              "Check the code or retry in one minute.",
              "Vérifiez le code ou réessayez dans une minute.",
            )
          : status === "ok"
            ? l("Отправлено", "Nosūtīts", "Sent", "Envoyé")
            : status}
      </p>
    </div>
  );
}
