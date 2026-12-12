import { createFileRoute } from "@tanstack/react-router";
import { Sitter } from "@/components/Sitter";
import { useApp } from "@/lib/store";
import { PageHeading } from "@/components/kit";
import { cardLabels, localeOf } from "@/lib/locales";
export const Route = createFileRoute("/sitter")({ component: SitterPage });
function SitterPage() {
  const { user, settings, selectedPetId } = useApp();
  return (
    <>
      <PageHeading back="/" title={cardLabels(localeOf(settings))[0]} />
      <Sitter key={(user?.id ?? "") + selectedPetId} />
    </>
  );
}
