import { Capacitor } from "@capacitor/core";
import type {
  CustomerInfo,
  PurchasesPackage,
  SubscriptionOption,
} from "@revenuecat/purchases-capacitor";
import { PLUS_ENTITLEMENT_ID, PLUS_PRODUCTS, type ProductId } from "./billing-config";

export type Entitlement = {
  plus: boolean;
  source: "store" | "mock";
  expiresAt?: string;
};

export type BillingOffer = {
  productId: ProductId;
  price?: string;
  trial?: { count: number; unit: "day" | "week" | "month" | "year" };
};

export interface BillingProvider {
  getOfferings(): Promise<BillingOffer[]>;
  purchase(productId: ProductId): Promise<Entitlement>;
  restore(): Promise<Entitlement>;
  getEntitlement(): Promise<Entitlement>;
  getSnapshot(): Entitlement;
  subscribe(listener: () => void): () => void;
}

const mockKey = "kepatina/billing-mock-plus";
const cacheKey = "kepatina/billing-store-entitlement";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The current session can still use the entitlement.
  }
}

export function createMockBilling(): BillingProvider {
  let current: Entitlement = { plus: read(mockKey) === "true", source: "mock" };
  const listeners = new Set<() => void>();
  return {
    async getOfferings() {
      return Object.values(PLUS_PRODUCTS).map(({ id }) => ({ productId: id }));
    },
    async purchase(productId) {
      if (!Object.values(PLUS_PRODUCTS).some(({ id }) => id === productId)) {
        throw new Error("Unknown billing product");
      }
      write(mockKey, "true");
      if (!current.plus) {
        current = { plus: true, source: "mock" };
        listeners.forEach((listener) => listener());
      }
      return current;
    },
    async restore() {
      return current;
    },
    async getEntitlement() {
      return current;
    },
    getSnapshot: () => current,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function cachedEntitlement(): Entitlement {
  try {
    const value = JSON.parse(read(cacheKey) ?? "null");
    if (
      value?.source === "store" &&
      value.plus === true &&
      (value.expiresAt === undefined || Date.parse(value.expiresAt) > Date.now())
    ) {
      return value;
    }
  } catch {
    // A new session starts without a stored entitlement.
  }
  return { plus: false, source: "store" };
}

function trialPeriod(period: string, cycles = 1): BillingOffer["trial"] {
  const match = /^P(\d+)([DWMY])$/.exec(period);
  if (!match) return undefined;
  const units = { D: "day", W: "week", M: "month", Y: "year" } as const;
  return { count: Number(match[1]) * cycles, unit: units[match[2] as keyof typeof units] };
}

function createNativeBilling(): BillingProvider {
  const platform = Capacitor.getPlatform();
  let current = cachedEntitlement();
  let revision = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let sdk: Promise<typeof import("@revenuecat/purchases-capacitor")> | undefined;
  const listeners = new Set<() => void>();
  const packages = new Map<ProductId, { pack: PurchasesPackage; option?: SubscriptionOption }>();

  function scheduleExpiration() {
    clearTimeout(timer);
    if (!current.plus || !current.expiresAt) return;
    const remaining = Date.parse(current.expiresAt) - Date.now();
    timer = setTimeout(
      () => {
        if (current.expiresAt && Date.parse(current.expiresAt) <= Date.now()) {
          update({ plus: false, source: "store" });
          void refresh();
        } else {
          scheduleExpiration();
        }
      },
      Math.min(Math.max(0, remaining), 2_147_483_647),
    );
  }

  function update(next: Entitlement) {
    revision++;
    if (next.plus === current.plus && next.expiresAt === current.expiresAt) return current;
    current = next;
    write(cacheKey, JSON.stringify(next));
    scheduleExpiration();
    listeners.forEach((listener) => listener());
    return current;
  }

  function apply(info: CustomerInfo) {
    const active = info.entitlements.active[PLUS_ENTITLEMENT_ID];
    if (active?.expirationDate && Date.parse(active.expirationDate) <= Date.now()) {
      return update({ plus: false, source: "store" });
    }
    return update({
      plus: Boolean(active),
      source: "store",
      ...(active?.expirationDate ? { expiresAt: active.expirationDate } : {}),
    });
  }

  function connect() {
    sdk ??= (async () => {
      const apiKey =
        platform === "android"
          ? import.meta.env["VITE_REVENUECAT_ANDROID_KEY"]
          : import.meta.env["VITE_REVENUECAT_IOS_KEY"];
      if (!apiKey) throw new Error("RevenueCat public SDK key is missing");
      const module = await import("@revenuecat/purchases-capacitor");
      await module.Purchases.configure({ apiKey });
      await module.Purchases.addCustomerInfoUpdateListener(apply);
      return module;
    })();
    return sdk;
  }

  async function refresh() {
    try {
      const { Purchases } = await connect();
      const before = revision;
      const { customerInfo } = await Purchases.getCustomerInfo();
      if (before === revision) apply(customerInfo);
    } catch {
      // Preserve the last verified entitlement while the store is unreachable.
    }
    return current;
  }

  async function getOfferings() {
    const { Purchases, INTRO_ELIGIBILITY_STATUS } = await connect();
    const { current: offering } = await Purchases.getOfferings();
    const matches = Object.values(PLUS_PRODUCTS).flatMap(({ id }) => {
      const pack = offering?.availablePackages.find(({ product }) =>
        platform === "android"
          ? (product.defaultOption?.productId ?? product.identifier.split(":")[0]) === id
          : product.identifier === id,
      );
      return pack ? [{ id, pack }] : [];
    });
    const iosFreeIds = matches
      .filter(({ pack }) => pack.product.introPrice?.price === 0)
      .map(({ id }) => id);
    const eligibility: Record<string, { status: number }> =
      platform === "ios" && iosFreeIds.length
        ? await Purchases.checkTrialOrIntroductoryPriceEligibility({
            productIdentifiers: iosFreeIds,
          }).catch(() => ({}))
        : {};
    packages.clear();
    return matches.map(({ id, pack }): BillingOffer => {
      const product = pack.product;
      const option = product.defaultOption ?? undefined;
      const free = option?.freePhase;
      const intro = product.introPrice;
      const eligible =
        eligibility[id]?.status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE;
      const trial =
        platform === "android" && free
          ? trialPeriod(free.billingPeriod.iso8601, free.billingCycleCount ?? 1)
          : intro && eligible
            ? trialPeriod(intro.period, intro.cycles)
            : undefined;
      packages.set(id, platform === "android" && trial && option ? { pack, option } : { pack });
      return {
        productId: id,
        price: option?.fullPricePhase?.price.formatted ?? product.priceString,
        ...(trial ? { trial } : {}),
      };
    });
  }

  scheduleExpiration();
  return {
    getOfferings,
    async purchase(productId) {
      const { Purchases, PURCHASES_ERROR_CODE } = await connect();
      if (!packages.has(productId)) await getOfferings();
      const entry = packages.get(productId);
      if (!entry) throw new Error("Product unavailable");
      try {
        const { customerInfo } = entry.option
          ? await Purchases.purchaseSubscriptionOption({ subscriptionOption: entry.option })
          : await Purchases.purchasePackage({ aPackage: entry.pack });
        return apply(customerInfo);
      } catch (error) {
        if (
          (error as { code?: string } | null)?.code ===
          PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR
        )
          return current;
        throw error;
      }
    },
    async restore() {
      const { Purchases } = await connect();
      const { customerInfo } = await Purchases.restorePurchases();
      return apply(customerInfo);
    },
    getEntitlement: refresh,
    getSnapshot: () => current,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const billing =
  Capacitor.isNativePlatform() && !import.meta.env.DEV
    ? createNativeBilling()
    : createMockBilling();
