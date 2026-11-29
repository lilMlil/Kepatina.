import { createFileRoute } from "@tanstack/react-router";
import { Card, PageHeading } from "@/components/kit";
import { plusCopy } from "@/lib/plus-i18n";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/terms")({ component: TermsPage });

function TermsPage() {
  const { settings } = useApp();
  const copy = plusCopy[settings.lang];
  return (
    <>
      <PageHeading back="/plus" title={copy.terms} />
      <Card className="space-y-3 text-sm">
        <p>{copy.termsBody}</p>
        <p>{copy.renewal}</p>
        <p>{copy.disclaimer}</p>
      </Card>
    </>
  );
}
