import { Link } from "@tanstack/react-router";
import { PLUS_DOCUMENT_LIMIT } from "@/lib/billing-config";
import { plusCopy } from "@/lib/plus-i18n";
import { useApp } from "@/lib/store";

export function UpgradePrompt({ documentsFull = false }: { documentsFull?: boolean }) {
  const { settings } = useApp();
  const copy = plusCopy[settings.lang];

  if (documentsFull) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        {copy.limit.replace("{count}", String(PLUS_DOCUMENT_LIMIT))}
      </p>
    );
  }

  return (
    <Link to="/plus" className="inline-flex py-2 text-sm font-bold text-primary underline">
      {copy.upgrade}
    </Link>
  );
}
