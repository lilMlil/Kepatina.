import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeading } from "@/components/kit";
import { SPECIES, speciesLabel, useApp } from "@/lib/store";
import { copyFor } from "@/lib/smart";
import { titles } from "@/lib/discover";
import type { Species } from "@/lib/reminders";

export const Route = createFileRoute("/encyclopedia")({ component: Guide });
type Translation = [string, string, string, string];
const entries: [Species, Translation, Translation][] = [
  [
    "Suns",
    ["Такса", "Taksis", "Dachshund", "Teckel"],
    [
      "Длинное туловище и короткие лапы. Бывает гладкошёрстной, длинношёрстной и жесткошёрстной.",
      "Garš ķermenis un īsas kājas. Ir īsspalvaini, garspalvaini un asspalvaini takši.",
      "Long body and short legs. Coats can be smooth, long or wire-haired.",
      "Corps allongé et pattes courtes. Poil ras, long ou dur.",
    ],
  ],
  [
    "Suns",
    ["Лабрадор-ретривер", "Labradoras retrīvers", "Labrador Retriever", "Labrador"],
    [
      "Порода с густой короткой шерстью и толстым у основания хвостом. Выводилась для подачи дичи.",
      "Īss, biezs apmatojums un pie pamatnes resna aste. Šķirne veidota medījuma pienešanai.",
      "A retrieving breed with a dense short coat and a tail thick at the base.",
      "Chien de rapport au poil court et dense, à la queue épaisse à la base.",
    ],
  ],
  [
    "Kaķis",
    ["Мейн-кун", "Meinkūns", "Maine Coon", "Maine coon"],
    [
      "Крупная порода из США с пушистым хвостом. На плечах шерсть короче, чем на животе.",
      "Liela ASV šķirne ar kuplu asti. Uz pleciem vilna ir īsāka nekā uz vēdera.",
      "A large American breed with a bushy tail. The coat is shorter on the shoulders than on the belly.",
      "Grande race américaine à queue touffue. Le poil est plus court aux épaules que sur le ventre.",
    ],
  ],
  [
    "Kaķis",
    ["Сиамская кошка", "Siāmas kaķis", "Siamese", "Siamois"],
    [
      "Голубые глаза и контрастный окрас. Уши, мордочка, лапы и хвост темнее тела.",
      "Zilas acis. Ausis, purns, ķepas un aste ir tumšāki par ķermeni.",
      "Blue eyes and a pointed coat. Ears, face, feet and tail are darker than the body.",
      "Yeux bleus. Les oreilles, le masque, les pattes et la queue sont plus foncés que le corps.",
    ],
  ],
  [
    "Trusis",
    ["Голландский баран", "Holandes auntrusis", "Holland Lop", "Bélier hollandais"],
    [
      "Небольшой кролик с висячими ушами и компактным туловищем.",
      "Neliels, kompakts trusis ar nokarenām ausīm.",
      "Small, compact rabbit with hanging ears.",
      "Petit lapin compact aux oreilles tombantes.",
    ],
  ],
  [
    "Trusis",
    ["Рекс", "Rekss", "Rex rabbit", "Lapin rex"],
    [
      "Короткая густая шерсть стоит почти вертикально и напоминает бархат.",
      "Īsā, biezā vilna aug gandrīz stāvus un atgādina samtu.",
      "Short dense fur stands almost upright, giving a velvet texture.",
      "Fourrure courte, dense et dressée, au toucher velouté.",
    ],
  ],
  [
    "Putns",
    ["Волнистый попугай", "Viļņpapagailis", "Budgerigar", "Perruche ondulée"],
    [
      "Австралийский попугай с длинным хвостом. У природной формы на крыльях тёмные волны.",
      "Austrālijas papagailis ar garu asti. Savvaļas formai uz spārniem ir tumši viļņi.",
      "Long-tailed Australian parrot. Wild birds have dark wavy wing markings.",
      "Perruche australienne à longue queue et aux ailes ondulées de noir chez la forme sauvage.",
    ],
  ],
  [
    "Putns",
    ["Корелла", "Nimfpapagailis", "Cockatiel", "Calopsitte"],
    [
      "Попугай из Австралии с подвижным хохолком. У природной формы щёки оранжевые.",
      "Austrālijas papagailis ar kustīgu cekulu. Savvaļas formai ir oranži vaigi.",
      "Australian parrot with a movable crest and orange cheeks in the wild form.",
      "Perroquet australien à huppe mobile et joues orange chez la forme sauvage.",
    ],
  ],
  [
    "Kāmis",
    ["Сирийский хомяк", "Sīrijas kāmis", "Syrian hamster", "Hamster doré"],
    [
      "Также известен как золотистый хомяк. Крупнее джунгарского, встречаются длинношёрстные формы.",
      "Saukts arī par zeltaino kāmi. Lielāks par Džungārijas kāmi, ir arī garspalvainas formas.",
      "Also called the golden hamster. Larger than the winter white, with long-haired varieties.",
      "Plus grand que le hamster russe. Il existe des variétés à poil long.",
    ],
  ],
  [
    "Kāmis",
    ["Джунгарский хомяк", "Džungārijas kāmis", "Winter white dwarf hamster", "Hamster russe"],
    [
      "Мелкий вид с тёмной полосой вдоль спины. При коротком световом дне мех может светлеть.",
      "Mazs kāmis ar tumšu muguras svītru. Īsās dienās kažoks var kļūt gaišāks.",
      "Small hamster with a dark dorsal stripe. Its coat can lighten as days shorten.",
      "Petit hamster à raie dorsale sombre. Son pelage peut pâlir quand les jours raccourcissent.",
    ],
  ],
  [
    "Jūrascūciņa",
    [
      "Абиссинская морская свинка",
      "Abesīnijas jūrascūciņa",
      "Abyssinian guinea pig",
      "Cobaye abyssinien",
    ],
    [
      "Шерсть растёт розетками, образуя гребни на спине и боках.",
      "Apmatojums veido rozetes un kores uz muguras un sāniem.",
      "Rosettes of hair form ridges along the back and sides.",
      "Les rosettes de poils forment des crêtes sur le dos et les flancs.",
    ],
  ],
  [
    "Jūrascūciņa",
    ["Перуанская морская свинка", "Peru jūrascūciņa", "Peruvian guinea pig", "Cobaye péruvien"],
    [
      "Длинная прямая шерсть спадает по бокам и может закрывать мордочку.",
      "Gara, taisna vilna krīt gar sāniem un var aizsegt purniņu.",
      "Long straight hair falls down the sides and may cover the face.",
      "Les longs poils lisses retombent sur les côtés et parfois sur le museau.",
    ],
  ],
  [
    "Rāpuļi",
    ["Пятнистый эублефар", "Leoparda gekons", "Leopard gecko", "Gecko léopard"],
    [
      "Наземный геккон с подвижными веками. В толстом хвосте запасает жир.",
      "Uz zemes dzīvojošs gekons ar kustīgiem plakstiņiem. Astē uzkrāj taukus.",
      "Ground-dwelling gecko with movable eyelids. Stores fat in its tail.",
      "Gecko terrestre aux paupières mobiles. Il stocke des graisses dans sa queue.",
    ],
  ],
  [
    "Rāpuļi",
    ["Бородатая агама", "Bārdainā agāma", "Bearded dragon", "Agame barbu"],
    [
      "Австралийская ящерица. Колючие чешуйки под горлом напоминают бороду.",
      "Austrālijas ķirzaka ar bārdai līdzīgām smailām zvīņām zem kakla.",
      "Australian lizard with spiny scales forming a beard beneath its throat.",
      "Lézard australien aux écailles épineuses formant une barbe sous la gorge.",
    ],
  ],
  [
    "Zivtiņas",
    ["Гуппи", "Gupija", "Guppy", "Guppy"],
    [
      "Пресноводная живородящая рыба. У самцов часто яркий веерообразный хвост.",
      "Dzīvdzemdētāja saldūdens zivs. Tēviņiem bieži ir koša vēdekļveida aste.",
      "A freshwater livebearer. Males often have colourful fan-shaped tails.",
      "Poisson vivipare d’eau douce. Les mâles ont souvent une queue colorée en éventail.",
    ],
  ],
  [
    "Zivtiņas",
    ["Золотая рыбка", "Zelta zivtiņa", "Goldfish", "Poisson rouge"],
    [
      "Пресноводная рыба семейства карповых. У разных форм одинарный или двойной хвост.",
      "Karpu dzimtas saldūdens zivs. Dažādām formām ir vienkārša vai dubulta aste.",
      "Freshwater member of the carp family. Varieties have single or double tails.",
      "Poisson d’eau douce de la famille des carpes. Queue simple ou double selon la variété.",
    ],
  ],
];
function Guide() {
  const { settings, t } = useApp(),
    l = copyFor(settings.lang);
  const [q, Q] = useState(""),
    [group, G] = useState("");
  const normalize = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[- ]/g, "");
  const results = entries.filter(
    ([s, n]) =>
      (!group || group === s) &&
      [...n, speciesLabel(t, s)].some((x) => normalize(x).includes(normalize(q.trim()))),
  );
  return (
    <>
      <PageHeading back="/" title={titles[settings.lang][1]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="search"
          className="min-w-0 rounded-xl border bg-card p-3"
          aria-label={t.medBreed}
          placeholder={l(
            "Поиск по названию",
            "Meklēt pēc nosaukuma",
            "Search by name",
            "Rechercher par nom",
          )}
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <select
          className="min-w-0 rounded-xl border bg-card p-3"
          aria-label={l("Группа", "Grupa", "Group", "Groupe")}
          value={group}
          onChange={(e) => G(e.target.value)}
        >
          <option value="">
            {l("Все животные", "Visi dzīvnieki", "All animals", "Tous les animaux")}
          </option>
          {SPECIES.map((s) => (
            <option key={s} value={s}>
              {speciesLabel(t, s)}
            </option>
          ))}
        </select>
      </div>
      <div role="status">
        {results.length
          ? l("Найдено", "Atrasti", "Results", "Résultats") + " · " + results.length
          : l("Ничего не найдено", "Nekas nav atrasts", "No matches", "Aucun résultat")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {results.map(([s, n, d]) => (
          <article key={n[2]} className="space-y-2 rounded-3xl border bg-card p-5 shadow-soft">
            <span className="text-sm font-bold text-primary">{speciesLabel(t, s)}</span>
            <h2 className="text-xl font-bold">{l(...n)}</h2>
            <p>{l(...d)}</p>
          </article>
        ))}
      </div>
      <Link to="/care" className="block font-bold text-primary underline">
        {t.careGuides}
      </Link>
    </>
  );
}
