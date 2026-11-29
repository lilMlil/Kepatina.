import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createMockBilling } from "@/lib/billing";
import {
  FREE_DOCUMENT_LIMIT,
  PLUS_DOCUMENT_LIMIT,
  PLUS_PRODUCTS,
  plusPrice,
} from "@/lib/billing-config";
import { canUse } from "@/lib/plus";
import { AppProvider, useApp } from "@/lib/store";
import type { Pet } from "@/lib/reminders";
import type { DocumentEntry } from "@/lib/memories";

vi.mock("@/integrations/supabase/client", () => ({ supabaseConfigured: false }));

describe("Plus access", () => {
  it("uses the plan's limits and requires Plus for premium actions", () => {
    expect(canUse(false, "addPet", 0)).toBe(true);
    expect(canUse(false, "addPet", 1)).toBe(false);
    expect(canUse(true, "addPet", 2)).toBe(true);
    expect(canUse(false, "addDocument", FREE_DOCUMENT_LIMIT - 1)).toBe(true);
    expect(canUse(false, "addDocument", FREE_DOCUMENT_LIMIT)).toBe(false);
    expect(canUse(true, "addDocument", FREE_DOCUMENT_LIMIT)).toBe(true);
    expect(canUse(true, "addDocument", PLUS_DOCUMENT_LIMIT)).toBe(false);

    for (const feature of ["cloud", "family", "charts", "visits", "medicalExport"] as const) {
      expect(canUse(false, feature)).toBe(false);
      expect(canUse(true, feature)).toBe(true);
    }
  });

  it("retains and lets free users manage existing items above the limits", () => {
    const pets: Pet[] = ["Poga", "Minka"].map((name) => ({
      id: name,
      name,
      species: "Kaķis",
      photo: null,
      createdAt: "2026-01-01",
    }));
    const documents: DocumentEntry[] = Array.from({ length: FREE_DOCUMENT_LIMIT + 1 }, (_, i) => ({
      id: String(i),
      petId: "Poga",
      title: "Record " + i,
      date: "2026-01-01",
      category: "medical",
      file: { id: String(i), name: "record.pdf", type: "application/pdf", size: 10 },
    }));
    localStorage.setItem("kepatina/state-v1", JSON.stringify({ pets, documents }));

    const { result, unmount } = renderHook(() => useApp(), { wrapper: AppProvider });
    try {
      act(() => {
        result.current.addPet("Pērle", "Kaķis", null);
        const { id: _existing, ...newDocument } = documents[0]!;
        expect(result.current.addDocument(newDocument)).toBe(false);
      });
      expect(result.current.pets).toEqual(pets);
      expect(result.current.documents).toEqual(documents);

      act(() => {
        result.current.updatePet("Minka", { name: "Mince" });
        result.current.updateDocuments((list) =>
          list.map((doc) => (doc.id === "0" ? { ...doc, title: "Updated" } : doc)),
        );
      });
      expect(result.current.pets.find((pet) => pet.id === "Minka")?.name).toBe("Mince");
      expect(result.current.documents.find((doc) => doc.id === "0")?.title).toBe("Updated");
    } finally {
      unmount();
      localStorage.removeItem("kepatina/state-v1");
    }
  });
});

describe("Plus pricing", () => {
  it("prefers the store's price and falls back to the configured euro prices", () => {
    expect(plusPrice("monthly", "$3.49")).toBe("$3.49");
    expect(plusPrice("yearly", "")).toBe("€12.99");
    expect(plusPrice("monthly")).toBe("€2.99");
    expect(plusPrice("lifetime")).toBe("€29.99");
  });
});

describe("mock billing", () => {
  const key = "kepatina/billing-mock-plus";

  it("lists products, notifies subscribers and restores persisted access", async () => {
    localStorage.removeItem(key);
    try {
      const mock = createMockBilling();
      const listener = vi.fn();
      const unsubscribe = mock.subscribe(listener);
      expect(await mock.getOfferings()).toEqual(
        Object.values(PLUS_PRODUCTS).map(({ id }) => ({ productId: id })),
      );
      expect(await mock.restore()).toEqual({ plus: false, source: "mock" });
      expect(await mock.purchase(PLUS_PRODUCTS.yearly.id)).toEqual({ plus: true, source: "mock" });
      expect(listener).toHaveBeenCalledTimes(1);
      unsubscribe();
      expect(await createMockBilling().restore()).toEqual({ plus: true, source: "mock" });
    } finally {
      localStorage.removeItem(key);
    }
  });

  it("supports a purchase in the current session when storage is blocked", async () => {
    const read = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      const mock = createMockBilling();
      expect((await mock.getEntitlement()).plus).toBe(false);
      expect((await mock.purchase(PLUS_PRODUCTS.lifetime.id)).plus).toBe(true);
      expect((await mock.restore()).plus).toBe(true);
    } finally {
      read.mockRestore();
      write.mockRestore();
    }
  });
});
