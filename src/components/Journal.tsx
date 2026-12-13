import { localeOf } from "@/lib/locales";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { copyFor } from "@/lib/smart";
import { useApp } from "@/lib/store";
import { box } from "./SmartTools";
import { record, command } from "@/lib/journal";
import type { Pet } from "@/lib/reminders";
const voice = registerPlugin<{ listen: (o: { lang: string }) => Promise<{ text: string }> }>(
  "CareVoice",
);
type Speech = new () => {
  lang: string;
  start(): void;
  abort(): void;
  onerror: () => void;
  onend: () => void;
  onresult: (e: { results: [[{ transcript: string }]] }) => void;
};
export function Journal({ pet }: { pet: Pet }) {
  const { settings, owner, updatePet, family, t } = useApp();
  const l = copyFor(settings.lang),
    navigate = useNavigate();
  const [value, set] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(false);
  const ref = useRef<InstanceType<Speech> | null>(null);
  useEffect(() => () => ref.current?.abort(), []);
  const labels = {
    feed: l("Кормление", "Barošana", "Feeding", "Repas"),
    water: l("Вода", "Ūdens", "Water", "Eau"),
    walk: l("Прогулка", "Pastaiga", "Walk", "Promenade"),
    task: t.tabReminders,
    dose: t.medsTitle,
    undo: l("Отменено", "Atcelts", "Undone", "Annulé"),
  };
  function log(action: "feed" | "water" | "walk") {
    const previous = pet.journal?.find((e) => e.action === action);
    if (
      previous &&
      Date.now() - previous.at < 3600000 &&
      !confirm(
        l(
          "Уже отмечено за последний час. Повторить?",
          "Jau atzīmēts pēdējā stundā. Atkārtot?",
          "Already logged this hour. Repeat?",
          "Déjà enregistré cette heure. Répéter ?",
        ) +
          " " +
          previous.actor +
          " " +
          new Date(previous.at).toLocaleTimeString(localeOf(settings)),
      )
    )
      return;
    updatePet(pet.id, { journal: record([pet], pet.id, owner.name, action)[0]!.journal! });
    set("");
  }
  async function listen() {
    const lang = { lv: "lv-LV", ru: "ru-RU", en: "en-GB", fr: "fr-FR" }[settings.lang];
    wait(true);
    fail(false);
    set("");
    try {
      if (Capacitor.getPlatform() === "android") {
        set((await voice.listen({ lang })).text);
        wait(false);
        return;
      }
      const w = window as Window & { SpeechRecognition?: Speech; webkitSpeechRecognition?: Speech };
      const API = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!API) throw Error();
      const r = (ref.current = new API());
      r.lang = lang;
      r.onresult = (e) => set(e.results[0][0].transcript);
      r.onend = () => wait(false);
      r.onerror = () => {
        fail(true);
        wait(false);
      };
      r.start();
    } catch {
      fail(true);
      wait(false);
    }
  }
  const normalized = value.trim().replace(/[.!?]+$/, "");
  const named = normalized.toLowerCase().endsWith(" " + pet.name.toLowerCase());
  const action = command(named ? normalized.slice(0, -pet.name.length).trim() : normalized);
  const manual = action === "feed" || action === "walk" || action === "water" ? action : null;
  return (
    <details className={box}>
      <summary>
        {l("Журнал и голос", "Žurnāls un balss", "Journal & voice", "Journal et voix")} · {pet.name}
      </summary>
      <p>
        {family?.sharedPetOwners[pet.id]
          ? l("Видит вся семья", "Redz ģimene", "Shared with family", "Partagé en famille")
          : l("Личный журнал", "Privāts žurnāls", "Private journal", "Journal privé")}
      </p>
      <div className="flex flex-wrap gap-2">
        {(["feed", "water", "walk"] as const).map((a) => (
          <button key={a} onClick={() => log(a)}>
            {labels[a]}
          </button>
        ))}
      </div>
      <details>
        <summary>
          {l("Голосовое управление", "Balss vadība", "Voice commands", "Commandes vocales")}
        </summary>
        <p>
          {l(
            "Речь может обрабатываться сервисом устройства",
            "Balsi var apstrādāt ierīces pakalpojums",
            "Your device service may process speech",
            "Le service vocal peut traiter votre voix",
          )}
        </p>
        <p>
          {l(
            "Покормила · Вода · Прогулка · Документы · Расходы · Напоминания · Здоровье · Продукты",
            "Pabaroju · Ūdens · Pastaiga · Dokumenti · Izdevumi · Atgādinājumi · Veselība · Pārtika",
            "Fed · Water · Walk · Documents · Expenses · Reminders · Health · Food",
            "J’ai nourri · Eau · Promenade · Documents · Dépenses · Rappels · Santé · Aliments",
          )}
        </p>
        <button disabled={busy} onClick={listen}>
          🎙 {busy ? "…" : l("Говорить", "Runāt", "Speak", "Parler")}
        </button>
        <input
          aria-label={l("Команда", "Komanda", "Command", "Commande")}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
        {error && (
          <p role="alert">
            {l(
              "Введите команду вручную",
              "Ievadiet komandu",
              "Type a command",
              "Saisir une commande",
            )}
          </p>
        )}
        {action ? (
          <button
            onClick={() => {
              if (action === "feed" || action === "water" || action === "walk") log(action);
              else void navigate({ to: action });
            }}
          >
            {l("Подтвердить", "Apstiprināt", "Confirm", "Confirmer")} ·{" "}
            {manual ? labels[manual] + " · " + pet.name : value}
          </button>
        ) : (
          value && (
            <p>
              {l(
                "Команда не распознана",
                "Nezināma komanda",
                "Unknown command",
                "Commande inconnue",
              )}
            </p>
          )
        )}
      </details>
      <ol className="max-h-80 overflow-y-auto">
        {pet.journal?.map((e, i) => (
          <li className="border-t py-2" key={i}>
            {new Date(e.at).toLocaleString(localeOf(settings))} · {e.actor || "—"}
            <br />
            <strong>{labels[e.action]}</strong> {e.detail}
          </li>
        ))}
      </ol>
    </details>
  );
}
