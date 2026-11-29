import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Card, GhostButton, PageHeading, PrimaryButton } from "@/components/kit";
import { billing, type BillingOffer, type Entitlement } from "@/lib/billing";
import { plusPrice, PLUS_PRODUCTS, type PlusPlan } from "@/lib/billing-config";
import { usePlus } from "@/lib/plus";
import { plusCopy } from "@/lib/plus-i18n";
import { privacyDocs } from "@/lib/privacy-i18n";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/plus")({ component: PlusPage });

function PlusPage() {
  const { settings } = useApp();
  const lang = settings.lang;
  const copy = plusCopy[lang];
  const entitlement = usePlus();
  const [offers, setOffers] = useState<BillingOffer[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"noPurchase" | "unavailable">();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let live = true;
    billing.getOfferings().then(
      (available) => {
        if (!live) return;
        setOffers(available);
        setLoaded(true);
        if (available.length !== Object.keys(PLUS_PRODUCTS).length) setStatus("unavailable");
      },
      () => {
        if (!live) return;
        setLoaded(true);
        setStatus("unavailable");
      },
    );
    return () => {
      live = false;
    };
  }, []);

  async function run(action: () => Promise<Entitlement>, restoring = false) {
    setBusy(true);
    setStatus(undefined);
    try {
      const next = await action();
      if (restoring && !next.plus) setStatus("noPurchase");
    } catch {
      setStatus("unavailable");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading back="/settings" title="Ķepatiņa Plus" />
      <Card className="space-y-3">
        {entitlement.plus && <p className="font-bold text-safe">{copy.active}</p>}
        <ul className="space-y-2">
          {copy.benefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2 text-sm">
              <Check className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              {benefit}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">{copy.locked}</p>
      </Card>
      <Card className="space-y-3">
        {(Object.keys(PLUS_PRODUCTS) as PlusPlan[]).map((plan) => {
          const { id } = PLUS_PRODUCTS[plan];
          const offer = offers.find(({ productId }) => productId === id);
          const trial = offer?.trial;
          const duration =
            trial &&
            new Intl.NumberFormat(lang, {
              style: "unit",
              unit: trial.unit,
              unitDisplay: "long",
            }).format(trial.count);
          return (
            <div key={id} className="space-y-1">
              <PrimaryButton
                className="w-full justify-between"
                disabled={
                  busy ||
                  !offer ||
                  (entitlement.plus && (plan !== "lifetime" || !entitlement.expiresAt))
                }
                onClick={() => void run(() => billing.purchase(id))}
              >
                <span>{copy.plans[plan]}</span>
                <span>{plusPrice(plan, offer?.price)}</span>
              </PrimaryButton>
              {duration && (
                <p className="px-2 text-sm">{copy.trial.replace("{duration}", duration)}</p>
              )}
            </div>
          );
        })}
        <GhostButton disabled={busy} onClick={() => void run(() => billing.restore(), true)}>
          {copy.restore}
        </GhostButton>
        {(busy || !loaded || status) && (
          <p role="status" className="text-sm">
            {busy || !loaded ? copy.working : status && copy[status]}
          </p>
        )}
        {entitlement.source === "mock" && (
          <p className="text-sm text-muted-foreground">{copy.demo}</p>
        )}
      </Card>
      <Card className="space-y-2 text-sm text-muted-foreground">
        <p>{copy.renewal}</p>
        <p>{copy.disclaimer}</p>
        <div className="flex flex-wrap gap-3 font-bold text-primary">
          <Link to="/terms">{copy.terms}</Link>
          <Link to="/privacy">{privacyDocs[lang].linkLabel}</Link>
        </div>
      </Card>
    </>
  );
}
