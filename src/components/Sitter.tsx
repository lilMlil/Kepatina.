import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/store";
import { copyFor } from "@/lib/smart";
import { box } from "./SmartTools";
type Pass = {
  code: string;
  owner: boolean;
  taken: boolean;
  pet: string;
  notes: string;
  expires: string;
  events: { task: number; at: string }[];
};
export function Sitter() {
  const { user, settings, pets, selectedPet, family } = useApp();
  const l = copyFor(settings.lang),
    pet = selectedPet ?? pets[0];
  const [items, set] = useState<Pass[]>([]),
    [code, C] = useState(""),
    [notes, N] = useState(""),
    [days, D] = useState(1),
    [error, E] = useState(false),
    [busy, B] = useState(false),
    [open, O] = useState(true);
  const [copied, mark] = useState("");
  const lock = useRef(false);
  async function run(op: string, args: Record<string, string | number> = {}) {
    if (!user || lock.current) return;
    lock.current = true;
    B(true);
    try {
      const { data, error } = await supabase.rpc("sitter_manage", { op, ...args });
      if (error || !Array.isArray(data)) throw Error();
      set(data as unknown as Pass[]);
      E(false);
      if (op === "claim") C("");
      if (op === "create") N("");
    } catch {
      E(true);
      set([]);
    } finally {
      lock.current = false;
      B(false);
    }
  }
  useEffect(() => {
    if (!open || !user) return;
    void run("list");
    const refresh = () => {
      if (!document.hidden) void run("list");
    };
    document.addEventListener("visibilitychange", refresh);
    const timer = setInterval(() => {
      if (!document.hidden) void run("list");
    }, 30000);
    const expiry = setInterval(
      () => set((old) => old.filter((p) => Date.parse(p.expires) > Date.now())),
      1000,
    );
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(timer);
      clearInterval(expiry);
    };
  }, [open, user?.id]);
  const revoke = l("Отозвать", "Atsaukt", "Revoke", "Révoquer");
  return (
    <details
      open={open}
      className={box}
      onToggle={(e) => {
        if (e.target === e.currentTarget) O(e.currentTarget.open);
      }}
    >
      <summary>
        {l("Временный опекун", "Pagaidu aprūpētājs", "Temporary sitter", "Garde temporaire")}
      </summary>
      {!user ? (
        <p>{l("Войдите в аккаунт", "Pierakstieties", "Sign in first", "Connectez-vous")}</p>
      ) : (
        <>
          <p>
            {l(
              "Первый получатель кода видит только кличку и эти инструкции. Передавайте код лично.",
              "Pirmais koda lietotājs redz tikai vārdu un norādes. Sūtiet privāti.",
              "Only the first account to claim the code sees the pet name and these instructions. Share privately.",
              "Seul le premier compte utilisant le code voit le nom et les consignes. Envoyez en privé.",
            )}
          </p>
          {pet &&
            (!family?.sharedPetOwners[pet.id] || family.sharedPetOwners[pet.id] === user.id) && (
              <>
                <label>
                  {pet.name} ·{" "}
                  {l(
                    "Одна задача со временем на строку",
                    "Viens uzdevums ar laiku rindā",
                    "One timed task per line",
                    "Une tâche avec horaire par ligne",
                  )}
                  <textarea
                    className="w-full rounded-xl border bg-background p-3"
                    maxLength={2000}
                    value={notes}
                    onChange={(e) => N(e.target.value)}
                  />
                </label>
                <label>
                  {l("Дней", "Dienas", "Days", "Jours")}{" "}
                  <input
                    type="number"
                    aria-label={l("Дней", "Dienas", "Days", "Jours")}
                    min={1}
                    max={30}
                    value={days}
                    onChange={(e) => D(+e.target.value)}
                  />
                </label>
                <button
                  disabled={
                    busy || !notes.trim() || days < 1 || days > 30 || !Number.isInteger(days)
                  }
                  onClick={() =>
                    run("create", {
                      pet_name: pet.name,
                      notes: notes
                        .split("\n")
                        .map((x) => x.trim())
                        .filter(Boolean)
                        .join("\n"),
                      days,
                    })
                  }
                >
                  {l("Создать код", "Izveidot kodu", "Create code", "Créer un code")}
                </button>
              </>
            )}
          <div>
            <input
              aria-label={l("Код опекуна", "Aprūpētāja kods", "Sitter code", "Code de garde")}
              placeholder={l("Код опекуна", "Aprūpētāja kods", "Sitter code", "Code de garde")}
              value={code}
              onChange={(e) => C(e.target.value)}
            />
            <button
              disabled={busy || !code.trim()}
              onClick={() => run("claim", { token: code.trim() })}
            >
              {l("Принять", "Pieņemt", "Accept", "Accepter")}
            </button>
          </div>
          <button disabled={busy} onClick={() => run("list")}>
            ↻ {l("Обновить", "Atjaunot", "Refresh", "Actualiser")}
          </button>
          {error && (
            <p role="alert">
              {l(
                "Нет доступа. Проверьте код, сеть или настройку сервера.",
                "Nav piekļuves. Pārbaudiet kodu, tīklu vai serveri.",
                "Unavailable. Check code, network or server setup.",
                "Vérifiez le code, la connexion ou le serveur.",
              )}
            </p>
          )}
          {items.map((p) => (
            <article key={p.code} className="space-y-2 border-t pt-3 [overflow-wrap:anywhere]">
              <strong>
                {p.pet} · {l("до", "līdz", "until", "jusqu’au")}{" "}
                {new Date(p.expires).toLocaleString(settings.lang)}
              </strong>
              {p.owner && (
                <>
                  {!p.taken ? (
                    <div className="space-y-2">
                      <code className="block select-all break-all">{p.code}</code>
                      <button
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(p.code);
                            mark(p.code);
                          } catch {
                            mark("manual" + p.code);
                          }
                        }}
                      >
                        {copied === p.code
                          ? l("Скопировано", "Nokopēts", "Copied", "Copié")
                          : l("Копировать код", "Kopēt kodu", "Copy code", "Copier le code")}
                      </button>
                      {copied === "manual" + p.code && (
                        <p role="status">
                          {l(
                            "Выделите код и скопируйте вручную",
                            "Iezīmē un nokopē kodu",
                            "Select and copy the code manually",
                            "Sélectionnez et copiez le code",
                          )}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p>✓ {l("Принято", "Pieņemts", "Accepted", "Accepté")}</p>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (confirm(revoke + "?")) void run("revoke", { token: p.code });
                    }}
                  >
                    {revoke}
                  </button>
                </>
              )}
              {p.notes.split("\n").map((x, i) => (
                <div key={i}>
                  {x}{" "}
                  {!p.owner && (
                    <button
                      disabled={busy}
                      onClick={() => run("done", { token: p.code, task_no: i })}
                    >
                      ✓ {l("Выполнено", "Paveikts", "Done", "Fait")}
                    </button>
                  )}
                </div>
              ))}
              <ol className="max-h-52 overflow-auto">
                {p.events.map((e, i) => (
                  <li key={i}>
                    ✓ {new Date(e.at).toLocaleString(settings.lang)} · {p.notes.split("\n")[e.task]}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </>
      )}
    </details>
  );
}
