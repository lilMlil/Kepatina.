import {localCopy} from "@/lib/translation";
import { Barcode } from "@/components/SmartTools";
import { Carousel } from "./Carousel";
import { CareTransfer } from "./CareTransfer";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useApp } from "@/lib/store";
import { courseEnd, doseKey, localDate } from "@/lib/meds";
import { estimate, happens, offset } from "@/lib/planner";
import { expenseTotal } from "@/lib/expenses";
import type { Pet } from "@/lib/reminders";
const labels = {
  ru: [
    "Запасы корма",
    "Корм",
    "Остаток сегодня, г",
    "Расход в день, г",
    "Полных дней",
    "Пополнить к",
    "Календарь",
    "Сегодня",
    "Нет событий",
    "Статистика",
    "Расходы за месяц",
    "за тот же период прошлого месяца",
    "Отмечено приёмов из запланированных к этому моменту",
    "Изменение веса за месяц",
    "Нужны два замера",
    "Предыдущий месяц",
    "Следующий месяц",
    "Пора пополнить запас",
  ],
  lv: [
    "Barības krājumi",
    "Barība",
    "Atlikums šodien, g",
    "Patēriņš dienā, g",
    "Pilnas dienas",
    "Papildināt līdz",
    "Kalendārs",
    "Šodien",
    "Nav notikumu",
    "Statistika",
    "Mēneša izdevumi",
    "tajā pašā periodā iepriekšējā mēnesī",
    "Atzīmētās devas no līdz šim plānotajām",
    "Svara izmaiņas mēnesī",
    "Vajadzīgi divi mērījumi",
    "Iepriekšējais mēnesis",
    "Nākamais mēnesis",
    "Papildini krājumus",
  ],
  en: [
    "Food stock",
    "Food",
    "Remaining today, g",
    "Daily use, g",
    "Full days",
    "Refill by",
    "Calendar",
    "Today",
    "No events",
    "Insights",
    "Monthly expenses",
    "same period last month",
    "Doses marked out of those due so far",
    "Monthly weight change",
    "Two measurements needed",
    "Previous month",
    "Next month",
    "Restock soon",
  ],
  fr: [
    "Stock de nourriture",
    "Aliment",
    "Reste ce jour, g",
    "Consommation par jour, g",
    "Jours complets",
    "Racheter avant le",
    "Calendrier",
    "Aujourd’hui",
    "Aucun événement",
    "Statistiques",
    "Dépenses du mois",
    "même période le mois dernier",
    "Prises cochées sur celles prévues à ce jour",
    "Variation du poids ce mois-ci",
    "Deux mesures nécessaires",
    "Mois précédent",
    "Mois suivant",
    "Renouveler le stock",
  ],
} as const;
const box = "rounded-3xl border bg-card p-4 space-y-3";
const button = "rounded-xl bg-secondary p-3 font-bold text-primary";
function useToday() {
  const [today, set] = useState(localDate);
  useEffect(() => {
    const timer = setInterval(() => set(localDate()), 60000);
    return () => clearInterval(timer);
  }, []);
  return today;
}
type Navigation = readonly [string, string];

export function PetPlanner({ navigation }: { navigation: Navigation }) {
  const { selectedPet, pets } = useApp();
  const pet = selectedPet ?? pets[0];
  const today = useToday();
  if (!pet) return null;
  return <PlannerCards key={pet.id} pet={pet} today={today} navigation={navigation} />;
}
function StockPanel({ pet, today }: { pet: Pet; today: string }) {
  const { settings, t, updatePet } = useApp();
  const l = localCopy(labels[settings.lang],settings.lang);
  const s = pet.stock;
  const info = s && estimate(s, today);
  const [name, setName] = useState(s?.name ?? "");
  const [grams, setGrams] = useState(String(info?.left ?? ""));
  const [daily, setDaily] = useState(String(s?.daily ?? ""));
  return (
    <details className={box}>
      <summary className="cursor-pointer font-bold text-primary">
        {l[0]} · {pet.name}
        {info && (
          <span className="block">
            {info.left} g · {l[4]}: {info.days}{" "}
            {info.days <= 3 && <span className="text-warn"> · {l[17]}</span>}
          </span>
        )}
      </summary>
      <Barcode
        pet={pet}
        fill={(n, g) => {
          setName(n);
          setGrams(g);
        }}
      />
      {info && (
        <p>
          {l[5]} {new Date(info.empty + "T12:00").toLocaleDateString(settings.lang)}
        </p>
      )}
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          updatePet(pet.id, {
            stock: { name: name.trim(), daily: Number(daily), grams: Number(grams), date: today },
          });
          toast.success(t.saved);
        }}
      >
        <label className="block">
          {l[1]}
          <input
            className="block w-full rounded-xl border bg-background p-3"
            required
            pattern=".*\S.*"
            maxLength={70}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {[grams, daily].map((v, i) => (
          <label className="block" key={i}>
            {l[i + 2]}
            <input
              type="number"
              inputMode="numeric"
              min={i}
              max={1000000}
              required
              className="block w-full rounded-xl border bg-background p-3"
              value={v}
              onChange={(e) => (i ? setDaily : setGrams)(e.target.value)}
            />
          </label>
        ))}
        <button className={button}>{t.save}</button>
        {s && (
          <button
            type="button"
            className="p-3"
            onClick={() => {
              if (window.confirm(t.hDeleteQ)) updatePet(pet.id, { stock: undefined });
            }}
          >
            {t.delete}
          </button>
        )}
      </form>
    </details>
  );
}
function PlannerCards({
  pet,
  today,
  navigation,
}: {
  pet: Pet;
  today: string;
  navigation: Navigation;
}) {
  const { t, settings, reminders, visits, vaccines, weights, meds = [], expenses = [] } = useApp();
  const lang = settings.lang,
    l = localCopy(labels[lang],lang);
  const [date, setDate] = useState(today);
  const first = date.slice(0, 7) + "-01";
  const start = new Date(first + "T12:00");
  const month = (n: number) => localDate(new Date(start.getFullYear(), start.getMonth() + n, 1));
  const prev = month(-1),
    next = month(1);
  const days = Array.from({ length: Number(offset(next, -1).slice(-2)) }, (_, i) =>
    offset(first, i),
  );
  const mine = (item: { petId: string }) => item.petId === pet.id;
  const courses = meds.filter(mine);
  const refill = pet.stock && estimate(pet.stock, today).empty;
  const now = new Date();
  let done = 0,
    due = 0;
  const events = days.map((day) => {
    const items = reminders
      .filter((r) => mine(r) && happens(r, day))
      .map(
        (r) =>
          new Date(r.dueAt).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }) +
          " · " +
          r.title,
      );
    for (const m of courses) {
      if (day < m.startDate || day > courseEnd(m)) continue;
      for (const time of m.times) {
        const checked = m.done[doseKey(day, time)];
        if (new Date(day + "T" + time) <= now) {
          due++;
          if (checked) done++;
        }
        items.push(time + " · " + m.name + (checked ? " ✓" : ""));
      }
    }
    for (const v of visits)
      if (mine(v) && v.date === day) items.push(t.hTabVisits + " · " + v.reason);
    for (const v of vaccines)
      if (mine(v) && (v.nextDue === day || v.date === day))
        items.push((v.nextDue === day ? t.catVaccine : t.hTabVaccines + " ✓") + " · " + v.name);
    if (day === refill) items.push(l[17] + " · " + pet.stock?.name);
    return items.sort();
  });
  const current = events[Number(date.slice(-2)) - 1] ?? [];
  const end = next <= today ? offset(next, -1) : today;
  const previousEnd =
    next <= today
      ? offset(first, -1)
      : [prev.slice(0, 8) + today.slice(-2), offset(first, -1)].sort()[0]!;
  const sum = (from: string, to: string) =>
    expenseTotal(expenses.filter((e) => mine(e) && e.date >= from && e.date <= to));
  const cost = sum(first, end),
    old = sum(prev, previousEnd);
  const money = (n: number) =>
    new Intl.NumberFormat(lang, { style: "currency", currency: "EUR" }).format(n / 100);
  const w = weights
    .filter((x) => mine(x) && x.date >= first && x.date <= end)
    .sort((a, b) => a.date.localeCompare(b.date));
  const diff = w.length > 1 ? w.at(-1)!.kg - w[0]!.kg : null;
  const monthName = start.toLocaleDateString(lang, { month: "long", year: "numeric" });
  const calendar = (
    <details className={box}>
      <summary className="cursor-pointer font-bold text-primary">
        {l[6]} · {pet.name}
      </summary>
      <div className="flex items-center justify-between">
        <button className={button} aria-label={l[15]} onClick={() => setDate(prev)}>
          ‹
        </button>
        <strong aria-live="polite">{monthName}</strong>
        <button className={button} aria-label={l[16]} onClick={() => setDate(next)}>
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {days.slice(0, 7).map((d, i) => (
          <span key={d}>
            {new Date(2026, 0, 5 + i).toLocaleDateString(lang, { weekday: "short" })}
          </span>
        ))}
        {days.map((day, i) => (
          <button
            key={day}
            style={i === 0 ? { gridColumnStart: ((start.getDay() + 6) % 7) + 1 } : undefined}
            className={
              "min-h-12 rounded-lg font-bold " +
              (date === day
                ? "bg-primary text-primary-foreground"
                : day === today
                  ? "border-2 border-primary"
                  : "bg-secondary")
            }
            aria-label={day + " · " + events[i]!.length}
            aria-pressed={day === date}
            onClick={() => setDate(day)}
          >
            {i + 1}
            <span className="block text-xs">{events[i]!.length ? "●" : " "}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={button} onClick={() => setDate(today)}>
          {l[7]}
        </button>
        <Link className={button} to="/reminder-new" search={{ date }}>
          {t.addReminder}
        </Link>
      </div>
      <p className="font-bold">
        {new Date(date + "T12:00").toLocaleDateString(lang, { dateStyle: "long" })}
      </p>
      <div aria-live="polite">
        {current.length
          ? current.map((x, i) => (
              <p key={i} className="border-t py-2">
                {x}
              </p>
            ))
          : l[8]}
      </div>
    </details>
  );
  const statistics = (
    <details className={box}>
      <summary className="cursor-pointer font-bold text-primary">
        {l[9]} · {monthName}
      </summary>
      {first > today ? (
        <p>{l[8]}</p>
      ) : (
        <>
          <p>
            {l[10]} · <strong>{money(cost)}</strong> ({cost > old ? "+" : ""}
            {money(cost - old)})
          </p>
          <p>
            {l[11]} · {money(old)}
          </p>
          <p>
            {l[12]} · {done} / {due}
          </p>
          {!!due && <progress className="w-full" aria-label={l[12]} value={done} max={due} />}
          <p>
            {l[13]} ·{" "}
            {diff === null ? l[14] : (diff > 0 ? "+" : "") + Number(diff.toFixed(3)) + " kg"}
          </p>
          <p>
            {t.hTabVisits} ·{" "}
            {visits.filter((v) => mine(v) && v.date >= first && v.date <= end).length}
          </p>
        </>
      )}
    </details>
  );
  return (
    <Carousel
      adaptiveHeight
      prevLabel={navigation[0]}
      nextLabel={navigation[1]}
      items={[
        <StockPanel key={today + JSON.stringify(pet.stock)} pet={pet} today={today} />,
        calendar,
        statistics,
        <CareTransfer key="transfer" />,
      ]}
    />
  );
}
