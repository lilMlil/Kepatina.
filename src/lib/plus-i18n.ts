import type { Lang } from "./i18n";
import type { PlusPlan } from "./billing-config";

type PlusCopy = {
  plans: Record<PlusPlan, string>;
  benefits: string[];
  upgrade: string;
  active: string;
  restore: string;
  noPurchase: string;
  unavailable: string;
  working: string;
  trial: string;
  locked: string;
  renewal: string;
  disclaimer: string;
  terms: string;
  termsBody: string;
  limit: string;
  demo: string;
};

export const plusCopy: Record<Lang, PlusCopy> = {
  lv: {
    plans: { monthly: "1 mēnesis", yearly: "1 gads", lifetime: "Vienreizējs pirkums uz mūžu" },
    benefits: [
      "Vairāki mājdzīvnieku profili",
      "Koplietošana ar ģimeni un ģimenes čats",
      "Mākoņa dublējums un atjaunošana",
      "Svara grafiki, veterinārārsta vizīšu vēsture un medicīnisko datu eksports",
      "Vairāk vietas dokumentiem",
    ],
    upgrade: "Atvērt Ķepatiņa Plus",
    active: "Ķepatiņa Plus ir aktīvs",
    restore: "Atjaunot pirkumus",
    noPurchase: "Aktīvs Plus pirkums netika atrasts.",
    unavailable: "Veikals pašlaik nav pieejams. Mēģini vēlreiz vēlāk.",
    working: "Notiek apstrāde…",
    trial: "Bezmaksas izmēģinājums ({duration})",
    locked:
      "Ja Plus beidzas vai pirkums tiek atmaksāts, esošie mājdzīvnieki, dokumenti un ģimenes dati paliek pieejami. Vari tos skatīt un pārvaldīt. Ja sasniegts bezmaksas limits, jaunus profilus vai dokumentus pievienot nevar.",
    renewal:
      "Abonements atjaunojas automātiski, ja to neatceļ vismaz 24 stundas pirms perioda beigām. Abonementu vari pārvaldīt un atcelt sava Google Play vai App Store konta abonementu iestatījumos. Pēc bezmaksas izmēģinājuma sākas maksas abonements, ja tas nav laikus atcelts.",
    disclaimer: "Lietotne neaizstāj konsultāciju ar veterinārārstu.",
    terms: "Lietošanas noteikumi",
    termsBody:
      "Ķepatiņa Plus nodrošina šajā lietotnē norādītās maksas funkcijas. Maksājumu apstrādā Google Play vai App Store konts, ar kuru apstiprini pirkumu. Cena un norēķinu periods tiek parādīti pirms apstiprināšanas. Vienreizējais pirkums neatjaunojas. Par atmaksu vērsies veikalā, kurā veici pirkumu.",
    limit: "Sasniegts dokumentu limits ({count}). Lai pievienotu dokumentu, atbrīvo vietu.",
    demo: "Izmēģinājuma režīms. Maksājums netiks iekasēts.",
  },
  en: {
    plans: { monthly: "1 month", yearly: "1 year", lifetime: "One-time lifetime purchase" },
    benefits: [
      "Multiple pet profiles",
      "Family sharing and group chat",
      "Cloud backup and restore",
      "Weight charts, vet visit history, and medical record export",
      "More document storage",
    ],
    upgrade: "Explore Ķepatiņa Plus",
    active: "Ķepatiņa Plus is active",
    restore: "Restore purchases",
    noPurchase: "No active Plus purchase was found.",
    unavailable: "The store is unavailable right now. Try again later.",
    working: "Processing…",
    trial: "Free trial ({duration})",
    locked:
      "If Plus expires or your purchase is refunded, your existing pets, documents, and family data remain available to view and manage. You can add new profiles or documents while you are below the free limit.",
    renewal:
      "Subscriptions renew automatically unless cancelled at least 24 hours before the end of the current period. Manage or cancel your subscription in your Google Play or App Store account’s subscription settings. A free trial becomes a paid subscription unless cancelled in time.",
    disclaimer: "The app does not replace consultation with a veterinarian.",
    terms: "Terms of Use",
    termsBody:
      "Ķepatiņa Plus provides the paid features listed in the app. Payment is processed through the Google Play or App Store account you use to confirm the purchase. The price and billing period are shown before confirmation. The one-time purchase does not renew. Contact the store where you purchased for refunds.",
    limit: "You’ve reached the document limit ({count}). Free up space to add another document.",
    demo: "Demo mode. No payment will be collected.",
  },
  ru: {
    plans: { monthly: "1 месяц", yearly: "1 год", lifetime: "Разовая покупка навсегда" },
    benefits: [
      "Несколько профилей питомцев",
      "Семейный доступ и групповой чат",
      "Облачное резервное копирование и восстановление",
      "Графики веса, история визитов к ветеринару и экспорт медкарты",
      "Больше места для документов",
    ],
    upgrade: "Открыть Ķepatiņa Plus",
    active: "Ķepatiņa Plus активен",
    restore: "Восстановить покупки",
    noPurchase: "Активная покупка Plus не найдена.",
    unavailable: "Магазин сейчас недоступен. Попробуйте позже.",
    working: "Обработка…",
    trial: "Бесплатный пробный период ({duration})",
    locked:
      "После окончания Plus или возврата оплаты сохранённые профили питомцев, документы и семейные данные остаются доступны для просмотра и управления. Новые профили и документы можно добавлять, пока не достигнут бесплатный лимит.",
    renewal:
      "Подписка продлевается автоматически, если её не отменить минимум за 24 часа до конца текущего периода. Управлять подпиской и отменить её можно в настройках подписок аккаунта Google Play или App Store. Если не отменить пробный период вовремя, начнётся платная подписка.",
    disclaimer: "Приложение не заменяет консультацию ветеринара.",
    terms: "Условия использования",
    termsBody:
      "Ķepatiņa Plus даёт доступ к платным функциям, указанным в приложении. Платёж проводится через аккаунт Google Play или App Store, в котором вы подтверждаете покупку. Цена и период оплаты отображаются до подтверждения. Разовая покупка не продлевается. За возвратом средств обращайтесь в магазин, где совершили покупку.",
    limit: "Достигнут лимит документов ({count}). Освободите место, чтобы добавить документ.",
    demo: "Демонстрационный режим. Оплата не списывается.",
  },
  fr: {
    plans: { monthly: "1 mois", yearly: "1 an", lifetime: "Achat unique à vie" },
    benefits: [
      "Plusieurs profils d’animaux",
      "Partage familial et discussion de groupe",
      "Sauvegarde et restauration dans le cloud",
      "Courbes de poids, historique des visites vétérinaires et export du dossier médical",
      "Plus d’espace pour les documents",
    ],
    upgrade: "Découvrir Ķepatiņa Plus",
    active: "Ķepatiņa Plus est actif",
    restore: "Restaurer les achats",
    noPurchase: "Aucun achat Plus actif n’a été trouvé.",
    unavailable: "La boutique est indisponible pour le moment. Réessayez plus tard.",
    working: "Traitement en cours…",
    trial: "Essai gratuit ({duration})",
    locked:
      "Si Plus expire ou si votre achat est remboursé, vous pouvez toujours consulter et gérer les profils, documents et données familiales existants. Vous pouvez ajouter des profils ou des documents tant que la limite gratuite n’est pas atteinte.",
    renewal:
      "L’abonnement se renouvelle automatiquement sauf résiliation au moins 24 heures avant la fin de la période en cours. Vous pouvez gérer ou résilier votre abonnement dans les paramètres d’abonnement de votre compte Google Play ou App Store. L’essai gratuit devient payant s’il n’est pas résilié à temps.",
    disclaimer: "L’application ne remplace pas une consultation vétérinaire.",
    terms: "Conditions d’utilisation",
    termsBody:
      "Ķepatiņa Plus donne accès aux fonctionnalités payantes indiquées dans l’application. Le paiement est traité via le compte Google Play ou App Store utilisé pour confirmer l’achat. Le prix et la période de facturation sont affichés avant confirmation. L’achat unique ne se renouvelle pas. Pour un remboursement, contactez la boutique où vous avez effectué l’achat.",
    limit:
      "La limite de documents ({count}) est atteinte. Libérez de la place pour ajouter un document.",
    demo: "Mode de démonstration. Aucun paiement ne sera prélevé.",
  },
};
