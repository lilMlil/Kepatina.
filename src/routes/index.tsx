import { formatDate } from "@/lib/health";
import { navigationFor } from "@/lib/translations";
import { cardLabels, localeOf } from "@/lib/locales";
import { UserRound } from "lucide-react";
import { Journal } from "@/components/Journal";
import { PetPlanner } from "@/components/PetPlanner";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  BookUser,
  Bell,
  ClipboardCheck,
  HeartPulse,
  Info,
  ImagePlus,
  FileText,
  Plus,
  Stethoscope,
  Syringe,
  Pill,
  QrCode,
  UtensilsCrossed,
  Wallet,
  Leaf,
  ChevronRight,
  PawPrint,
} from "lucide-react";
import { Avatar, Card } from "@/components/kit";
import { Carousel } from "@/components/Carousel";
import { speciesLabel, useApp } from "@/lib/store";
import { expenseCategories, expenseTotal } from "@/lib/expenses";
import { localDate, nextDoses } from "@/lib/meds";
import { seasonFor, tipsFor } from "@/lib/seasonal";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const {
    t,
    pets,
    reminders,
    meds = [],
    expenses = [],
    selectedPetId,
    selectedPet,
    selectPet,
    owner,
    settings,
  } = useApp();
  const season = seasonFor();
  const seasonalTip = tipsFor(season, selectedPet?.species)[0];
  const nav = navigationFor(localeOf(settings));
  const checklistText = nav
    ? [nav.checklist, nav.prepare]
    : {
        lv: ["Jaunā mīluļa kontrolsaraksts", "Ko sagatavot pirms mājās, pirmajā nedēļā un mēnesī"],
        en: ["New pet checklist", "What to prepare before, in week one and month one"],
        ru: ["Чек-лист для нового питомца", "Что подготовить до, в первую неделю и месяц"],
        fr: [
          "Check-list du nouvel animal",
          "À préparer avant, la première semaine et le premier mois",
        ],
      }[settings.lang];
  const carouselLabels: readonly [string, string] = nav
    ? [nav.previous, nav.next]
    : (
        {
          lv: ["Iepriekšējais bloks", "Nākamais bloks"],
          en: ["Previous card", "Next card"],
          ru: ["Предыдущая карточка", "Следующая карточка"],
          fr: ["Carte précédente", "Carte suivante"],
        } as const
      )[settings.lang];
  const labels = cardLabels(localeOf(settings));
  const slides = [
    { to: "/sitter", icon: UserRound, title: labels[0], text: labels[3] },
    { to: "/tag", icon: QrCode, title: labels[1], text: labels[2], privateMode: true },
    { to: "/checklist", icon: ClipboardCheck, title: checklistText[0], text: checklistText[1] },
    { to: "/care", icon: BookOpen, title: t.careGuides, text: t.careGuidesTool },
    { to: "/tag", icon: QrCode, title: t.tagTitle, text: t.tagTool },
    { to: "/vaccines", icon: Syringe, title: t.vsTitle, text: t.vsTool },
    { to: "/passport", icon: BookUser, title: t.ppTitle, text: t.ppTool },
    { to: "/meds", icon: Pill, title: t.medsTitle, text: t.medsTool },
    { to: "/health", icon: HeartPulse, title: t.hTitle, text: t.hToolText },
    { to: "/memories", icon: ImagePlus, title: t.memoryTitle, text: t.memoriesToolText },
    { to: "/documents", icon: FileText, title: t.documentsTitle, text: t.documentsToolText },
  ] as const;
  const petName = (petId: string) => pets.find((p) => p.id === petId)?.name;
  // Pet reminders and the next dose of each medication course share one card format,
  // sorted together by time.
  const reminderCards = [
    ...reminders
      .filter((r) => !selectedPetId || r.petId === selectedPetId)
      .map((r) => ({
        key: r.id,
        at: new Date(r.dueAt),
        to: "/reminders" as const,
        title: r.title,
        meta: `${petName(r.petId)} · ${r.category}`,
      })),
    ...nextDoses(meds, localDate(), selectedPetId).map((d) => ({
      key: `${d.courseId}|${d.key}`,
      at: d.at,
      to: "/meds" as const,
      title: d.dose ? `${d.name} · ${d.dose}` : d.name,
      meta: `${petName(d.petId)} · ${t.medsTitle}`,
    })),
  ].sort((a, b) => a.at.getTime() - b.at.getTime());
  const monthKey = localDate().slice(0, 7);
  const monthRows = expenses.filter(
    (e) => (!selectedPetId || e.petId === selectedPetId) && e.date.startsWith(monthKey),
  );
  const money = (cents: number) =>
    new Intl.NumberFormat(localeOf(settings), { style: "currency", currency: "EUR" }).format(
      cents / 100,
    );
  // The newest expense of the month is shown as a card like the reminders; the month total sits in its header.
  const latestExpense = [...monthRows].sort((a, b) => b.date.localeCompare(a.date))[0];
  const infoSlides = [
    ...reminderCards.map((r) => {
      const late = r.at.getTime() < Date.now();
      return (
        <Link
          key={r.key}
          to={r.to}
          className="flex h-full min-h-[8rem] flex-col gap-1 rounded-2xl border bg-card p-4"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-primary">
            <Bell className="h-4 w-4 shrink-0" />
            <span className="truncate">{t.tabReminders}</span>
            {late && <span className="ml-auto text-xs text-danger">{t.overdue}</span>}
          </span>
          <span className="block break-words text-lg font-semibold leading-tight">{r.title}</span>
          <span className="block text-xs text-muted-foreground">{r.meta}</span>
          <span className="mt-auto block text-sm font-bold text-primary">
            {r.at.toLocaleString(localeOf(settings), {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        </Link>
      );
    }),
    ...(latestExpense
      ? [
          <Link
            key="expenses"
            to="/expenses"
            className="flex h-full min-h-[8rem] flex-col gap-1 rounded-3xl border bg-card p-4 shadow-soft"
          >
            <span className="flex items-center gap-2 text-sm font-bold text-primary">
              <Wallet className="h-4 w-4 shrink-0" />
              <span className="truncate">{t.exTitle}</span>
              <span className="ml-auto text-xs font-semibold text-muted-foreground">
                {money(expenseTotal(monthRows))}
              </span>
            </span>
            <span className="block break-words text-lg font-semibold leading-tight">
              {latestExpense.note ||
                t.exCategories[expenseCategories.indexOf(latestExpense.category)]}
            </span>
            <span className="block text-xs text-muted-foreground">
              {petName(latestExpense.petId)} ·{" "}
              {t.exCategories[expenseCategories.indexOf(latestExpense.category)]}
            </span>
            <span className="mt-auto block text-sm font-bold text-primary">
              {money(latestExpense.amountCents)} ·{" "}
              {formatDate(latestExpense.date, localeOf(settings))}
            </span>
          </Link>,
        ]
      : []),
  ];

  return (
    <>
      <section className="flex items-center justify-between gap-4 py-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{new Intl.DateTimeFormat(localeOf(settings), { dateStyle: "full" }).format(new Date())}</p>
          <h1 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl">{owner.name ? `${t.greeting.replace("!", "")}, ${owner.name}!` : t.greeting}</h1>
        </div>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><PawPrint className="h-6 w-6" /></span>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{t.yourPets}</h2>
          <Link to="/pets" className="text-sm font-bold text-primary">
            {t.manage}
          </Link>
        </div>
        {pets.length ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {pets.map((p) => (
              <button
                key={p.id}
                onClick={() => selectPet(p.id)}
                aria-pressed={p.id === selectedPetId}
                className={`flex min-w-0 items-center gap-3 rounded-2xl border p-3 text-left ${p.id === selectedPetId ? "border-primary bg-secondary" : "bg-card"}`}
              >
                <Avatar src={p.photo} size={56} />
                <span className="min-w-0 flex-1"><span className="block break-words text-lg font-bold">{p.name}</span><span className="block text-sm text-muted-foreground">{speciesLabel(t, p.species)}</span></span>
                <ChevronRight className="h-5 w-5 shrink-0 text-primary" />
              </button>
            ))}
          </div>
        ) : (
          <Card className="space-y-3">
            <h3 className="text-lg font-semibold">{t.noPetsTitle}</h3>
            <p className="text-sm text-muted-foreground">{t.noPetsBody}</p>
            <Link
              to="/pets"
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"
            >
              <Plus className="h-4 w-4" /> {t.addPet}
            </Link>
          </Card>
        )}
      </section>

      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        {([{to:"/food",icon:UtensilsCrossed,title:t.tabFood},{to:"/symptoms",icon:Stethoscope,title:t.tabSymptoms},{to:"/reminders",icon:Bell,title:t.tabReminders}] as const).map(x => (
          <Link key={x.to} to={x.to} className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border bg-card px-2 py-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-peach text-accent-foreground"><x.icon className="h-6 w-6" /></span>
            <span className="text-sm font-bold leading-snug [overflow-wrap:anywhere]">{x.title}</span>
          </Link>
        ))}
      </section>
      <PetPlanner navigation={carouselLabels} />
      {infoSlides.length > 0 && (
        <section>
          <Carousel
            prevLabel={carouselLabels[0]}
            nextLabel={carouselLabels[1]}
            items={infoSlides}
          />
        </section>
      )}

      <section className="home-tools space-y-3">
        <h2 className="text-xl font-semibold">{t.tools}</h2>
        <Link
          to="/expenses"
          className="flex items-center gap-3 rounded-3xl border bg-card p-4 shadow-soft"
        >
          <Wallet className="h-5 w-5 shrink-0 text-primary" />
          <span className="font-semibold">{t.exTitle}</span>
        </Link>
        <Link to="/seasonal" className="block rounded-3xl border bg-card p-4 shadow-soft">
          <span className="flex items-center gap-2 font-semibold">
            <Leaf className="h-5 w-5 text-primary" />
            {t.seasonTitle} · {t.seasonNames[season]}
          </span>
          {seasonalTip && (
            <span className="mt-2 block text-sm text-muted-foreground">
              {seasonalTip.copy[settings.lang][1]}
            </span>
          )}
        </Link>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {slides.map((x) => (
            <Link
              key={x.title}
              search={"privateMode" in x ? { privateMode: true } : {}}
              to={x.to}
              className="flex min-h-[76px] items-center gap-3 rounded-2xl border bg-card p-3"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-peach text-accent-foreground">
                <x.icon className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1"><span className="block break-words text-base font-semibold leading-snug">{x.title}</span><span className="sr-only">{x.text}</span></span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </section>

      {(selectedPet ?? pets[0]) && (
        <Journal key={selectedPet?.id ?? pets[0]?.id} pet={(selectedPet ?? pets[0])!} />
      )}
      <div className="flex gap-2 text-xs font-semibold text-warn">
        <Info className="h-4 w-4 shrink-0" /> {t.disclaimer}
      </div>
    </>
  );
}
