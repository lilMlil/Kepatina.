import { it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { Sitter } from "./Sitter";
import { clinicLinks } from "@/lib/discover";
const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("@/lib/store", () => ({
  useApp: () => ({
    user: { id: "owner" },
    settings: { lang: "en" },
    pets: [{ name: "Melnīte", id: "cat" }],
  }),
}));
vi.mock("./SmartTools", () => ({ box: "" }));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  rpc.mockReset();
});
const pass = {
  code: "demo-pass",
  owner: true,
  taken: false,
  pet: "Melnīte",
  notes: "08:00 breakfast",
  expires: new Date(Date.now() + 86400000).toISOString(),
  events: [],
};
it("sends only instructions, duration and pet name, and allows revocation", async () => {
  rpc
    .mockResolvedValueOnce({ data: [] })
    .mockResolvedValueOnce({ data: [pass] })
    .mockResolvedValueOnce({ data: [] });
  vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<Sitter />);
  fireEvent.change(screen.getByRole("textbox", { name: /One timed/ }), {
    target: { value: pass.notes },
  });
  const create = screen.getByText("Create code");
  await waitFor(() => expect(create).toBeEnabled());
  fireEvent.click(create);
  await screen.findByText(pass.code);
  expect(rpc).toHaveBeenCalledWith("sitter_manage", {
    op: "create",
    days: 1,
    pet_name: pass.pet,
    notes: pass.notes,
  });
  fireEvent.click(screen.getByText("Revoke"));
  await waitFor(() => expect(screen.queryByText(pass.code)).toBeNull());
  expect(rpc).toHaveBeenCalledWith("sitter_manage", { op: "revoke", token: pass.code });
});
it("lets a guest claim a code without showing owner controls for the pass", async () => {
  rpc
    .mockResolvedValueOnce({ data: [] })
    .mockResolvedValueOnce({ data: [{ ...pass, owner: false, taken: true }] });
  render(<Sitter />);
  fireEvent.change(screen.getByLabelText("Sitter code"), { target: { value: " demo-pass " } });
  await waitFor(() => expect(screen.getByText("Accept")).toBeEnabled());
  fireEvent.click(screen.getByText("Accept"));
  await screen.findByText(/Done/);
  expect(rpc).toHaveBeenCalledWith("sitter_manage", { op: "claim", token: pass.code });
  expect(screen.queryByText("Revoke")).toBeNull();
});
it("keeps a city inside the map query", () => {
  const links = clinicLinks(" Rīga & Centrs ", "lv");
  expect(new URL(links.map).searchParams.get("q")).toBe("Veterinārā klīnika Rīga & Centrs");
  expect(new URL(links.external).searchParams.get("query")).toBe(
    new URL(links.map).searchParams.get("q"),
  );
});
