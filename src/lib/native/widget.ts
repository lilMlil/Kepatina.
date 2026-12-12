import { Capacitor, registerPlugin } from "@capacitor/core";
import { localDate, nextDoses, type MedCourse } from "../meds";
const widget = registerPlugin<{ update(data: { summary: string }): Promise<void> }>("CareWidget");
export function widgetSummary(
  pets: { id: string; name: string }[],
  reminders: { petId: string; title: string; dueAt: string }[],
  meds: MedCourse[],
  lang: string,
) {
  const items = [
    ...reminders.map((r) => ({ at: new Date(r.dueAt), name: r.title, petId: r.petId })),
    ...nextDoses(meds, localDate()),
  ];
  const format = new Intl.DateTimeFormat(lang, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    items
      .filter((i) => Number.isFinite(i.at.getTime()) && pets.some((p) => p.id === i.petId))
      .sort((a, b) => a.at.getTime() - b.at.getTime())
      .slice(0, 2)
      .map(
        (i) =>
          format.format(i.at) + " · " + pets.find((p) => p.id === i.petId)?.name + " · " + i.name,
      )
      .join("\n") || pets.map((p) => p.name).join(" · ")
  );
}
export function updateWidget(summary: string) {
  if (Capacitor.getPlatform() === "android")
    void widget.update({ summary }).catch(() => console.warn("Widget unavailable"));
}
