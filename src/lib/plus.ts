import { useSyncExternalStore } from "react";
import { billing } from "./billing";
import { FREE_DOCUMENT_LIMIT, FREE_PET_LIMIT, PLUS_DOCUMENT_LIMIT } from "./billing-config";

type LimitFeature = "addPet" | "addDocument";
type PlusFeature = "family" | "cloud" | "charts" | "visits" | "medicalExport";

export function canUse(plus: boolean, feature: LimitFeature, count: number): boolean;
export function canUse(plus: boolean, feature: PlusFeature): boolean;
export function canUse(plus: boolean, feature: LimitFeature | PlusFeature, count = 0): boolean {
  switch (feature) {
    case "addPet":
      return plus || count < FREE_PET_LIMIT;
    case "addDocument":
      return count < (plus ? PLUS_DOCUMENT_LIMIT : FREE_DOCUMENT_LIMIT);
    default:
      return plus;
  }
}

export function usePlus() {
  return useSyncExternalStore(billing.subscribe, billing.getSnapshot, billing.getSnapshot);
}
