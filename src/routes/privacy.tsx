import { localCopy } from "@/lib/translation";
import { createFileRoute } from "@tanstack/react-router";
import { Card, PageHeading } from "@/components/kit";
import { fillPrivacy as fillTemplate, privacyDocs } from "@/lib/privacy-i18n";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function fillPrivacy(text: string) {
  const current = text.replace(/ (un lieto|and have|и у вас есть|et avez) Plus/, "");
  return current.includes("RevenueCat") ? current.split(". ")[0] + "." : current;
}

function PrivacyPage() {
  const { settings } = useApp();
  const d = privacyDocs[settings.lang];
  const display = (text: string) => fillTemplate(localCopy(fillPrivacy(text), settings.lang));
  return (
    <>
      <PageHeading back="/settings" title={display(d.title)} subtitle={display(d.updated)} />
      <Card>
        <p className="text-sm">{display(d.intro)}</p>
      </Card>
      {d.sections.map((s) => (
        <Card key={s.h} className="space-y-2">
          <h2 className="font-semibold">{display(s.h)}</h2>
          {s.p?.map((x) => (
            <p key={x} className="text-sm text-muted-foreground">
              {display(x)}
            </p>
          ))}
          {s.ul && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {s.ul.map((x) => (
                <li key={x}>{display(x)}</li>
              ))}
            </ul>
          )}
        </Card>
      ))}
    </>
  );
}
