import { copyFor } from "@/lib/smart";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sitter } from "@/components/Sitter";
import { useApp } from "@/lib/store";
import { PageHeading } from "@/components/kit";
import { cardLabels, localeOf } from "@/lib/locales";
export const Route = createFileRoute("/sitter")({ component: SitterPage });
function SitterPage() {
  const { user, settings, selectedPetId, pets, selectPet, family } = useApp();
  const l = copyFor(settings.lang);
  return (
    <>
      <PageHeading back="/" title={cardLabels(localeOf(settings))[0]} />
      {user &&
        (pets.length ? (
          <label className="block font-bold">
            {l("Питомец", "Mīlulis", "Pet", "Animal")}
            <select
              className="mt-2 w-full rounded-xl border bg-card p-3"
              value={selectedPetId || pets[0]?.id}
              onChange={(e) => selectPet(e.target.value)}
            >
              {pets.map((p) => (
                <option
                  key={p.id}
                  value={p.id}
                  disabled={
                    !!family?.sharedPetOwners[p.id] && family.sharedPetOwners[p.id] !== user.id
                  }
                >
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <Link className="block font-bold text-primary underline" to="/pets">
            {l("Добавить питомца", "Pievienot mīluli", "Add pet", "Ajouter un animal")}
          </Link>
        ))}
      {!user && (
        <Link className="block font-bold text-primary underline" to="/profile">
          {l("Перейти в профиль", "Atvērt profilu", "Open profile", "Ouvrir le profil")}
        </Link>
      )}
      <Sitter key={(user?.id ?? "") + selectedPetId} />
    </>
  );
}
