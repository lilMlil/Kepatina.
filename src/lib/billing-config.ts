export const PLUS_ENTITLEMENT_ID = "plus";

export const PLUS_PRODUCTS = {
  monthly: { id: "plus_monthly", fallbackPrice: "€2.99" },
  yearly: { id: "plus_yearly", fallbackPrice: "€12.99" },
  lifetime: { id: "plus_lifetime", fallbackPrice: "€29.99" },
} as const;

export type PlusPlan = keyof typeof PLUS_PRODUCTS;
export type ProductId = (typeof PLUS_PRODUCTS)[PlusPlan]["id"];

export const FREE_PET_LIMIT = 1;
// TODO: Confirm the account-wide document limits before launch.
export const FREE_DOCUMENT_LIMIT = 10;
export const PLUS_DOCUMENT_LIMIT = 100;

export function plusPrice(plan: PlusPlan, localizedPrice?: string): string {
  return localizedPrice || PLUS_PRODUCTS[plan].fallbackPrice;
}
