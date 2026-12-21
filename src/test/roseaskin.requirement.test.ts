import { describe, expect, it, vi } from "vitest";

import {
  addFromLibrary,
  checkInFor,
  clearExamples,
  dayKey,
  emptyState,
  isOnShelf,
  isRoutineComplete,
  needsWelcome,
  periodForHour,
  progress,
  routineFor,
  saveCheckIn,
  saveProfile,
  saveProduct,
  sampleState,
  skipQuiz,
  type SkinState,
  streak,
  toggleStep,
} from "../../expo/lib/skin";

const add = (state: SkinState, id: string, name: string, type: "cleanser" | "serum" | "spf" | "oil", am: boolean, pm: boolean) => {
  const result = saveProduct(state, { id, name, brand: "", type, am, pm });
  if (!result.ok) throw new Error(result.error);
  return result.state;
};

describe("A person can tick off their morning and evening skincare routine", () => {
  it("A morning-only product shows in the morning routine and not in the evening one", () => {
    const state = add(emptyState, "a", "Day SPF", "spf", true, false);
    expect(routineFor(state.products, "am").map((p) => p.name)).toEqual(["Day SPF"]);
    expect(routineFor(state.products, "pm")).toEqual([]);
  });

  it("The routine lists products in the order they go on, cleanser first and sunscreen last", () => {
    let state = add(emptyState, "a", "Day SPF", "spf", true, false);
    state = add(state, "b", "Serum", "serum", true, false);
    state = add(state, "c", "Cleanser", "cleanser", true, true);
    expect(routineFor(state.products, "am").map((p) => p.name)).toEqual(["Cleanser", "Serum", "Day SPF"]);
  });

  it("Ticking every step finishes the routine, and unticking one reopens it", () => {
    let state = add(emptyState, "a", "Cleanser", "cleanser", true, true);
    state = add(state, "b", "Day SPF", "spf", true, false);
    state = toggleStep(state, "2026-12-21", "am", "a");
    expect(progress(state, "2026-12-21", "am")).toEqual({ done: 1, total: 2 });
    expect(isRoutineComplete(state, "2026-12-21", "am")).toBe(false);
    state = toggleStep(state, "2026-12-21", "am", "b");
    expect(isRoutineComplete(state, "2026-12-21", "am")).toBe(true);
    expect(isRoutineComplete(state, "2026-12-21", "pm")).toBe(false);
    state = toggleStep(state, "2026-12-21", "am", "a");
    expect(isRoutineComplete(state, "2026-12-21", "am")).toBe(false);
  });

  it("Three finished days in a row count as a three-day run, and a missed day ends it", () => {
    let state = add(emptyState, "a", "Cleanser", "cleanser", true, false);
    for (const day of ["2026-12-21", "2026-12-20", "2026-12-19", "2026-12-17"]) state = toggleStep(state, day, "am", "a");
    expect(streak(state, new Date(2026, 11, 21))).toBe(3);
  });

  it("A product with no name, or in neither routine, is refused", () => {
    expect(saveProduct(emptyState, { id: "a", name: "  ", brand: "", type: "serum", am: true, pm: false }).ok).toBe(false);
    expect(saveProduct(emptyState, { id: "a", name: "Serum", brand: "", type: "serum", am: false, pm: false }).ok).toBe(false);
  });

  it("The app opens on the morning routine at 8 am and the evening routine at 9 pm", () => {
    expect(periodForHour(8)).toBe("am");
    expect(periodForHour(21)).toBe("pm");
  });
});

describe("A person can save a daily skin check-in with a note", () => {
  it("A check-in keeps how the skin felt, what was noticed and the note", () => {
    const result = saveCheckIn(emptyState, { day: "2026-12-21", feel: 4, concerns: ["dry"], note: "  After a new moisturiser " });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(checkInFor(result.state, "2026-12-21")).toEqual({ day: "2026-12-21", feel: 4, concerns: ["dry"], note: "After a new moisturiser" });
  });

  it("A check-in without a rating is refused", () => {
    expect(saveCheckIn(emptyState, { day: "2026-12-21", feel: 0, concerns: [], note: "" }).ok).toBe(false);
  });

  it("A second check-in on the same day replaces the first", () => {
    const first = saveCheckIn(emptyState, { day: "2026-12-21", feel: 2, concerns: [], note: "" });
    if (!first.ok) throw new Error(first.error);
    const second = saveCheckIn(first.state, { day: "2026-12-21", feel: 5, concerns: [], note: "Better" });
    if (!second.ok) throw new Error(second.error);
    expect(second.state.checkins).toHaveLength(1);
    expect(checkInFor(second.state, "2026-12-21")?.feel).toBe(5);
  });

  it("The example data opens with today's morning routine part-way through", () => {
    const today = new Date(2026, 11, 21);
    const state = sampleState(today);
    const { done, total } = progress(state, dayKey(today), "am");
    expect(done).toBeGreaterThan(0);
    expect(done).toBeLessThan(total);
  });
});

// The library feed's database rows, standing in for Rose AI's product table.
const libraryRows = vi.hoisted(() => ({
  rows: [] as { id: string; name: string; brand: string; category: string; verification_status: string; normalized_key: string; why?: string }[],
  filters: [] as string[],
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => {
      const query = {
        select: () => query,
        eq: () => query,
        in: () => query,
        neq: (column: string, value: string) => {
          libraryRows.filters.push(`${column}!=${value}`);
          return query;
        },
        or: (filter: string) => {
          libraryRows.filters.push(filter);
          return query;
        },
        order: () => query,
        range: () => Promise.resolve({ data: libraryRows.rows, error: null }),
      };
      return query;
    },
  }),
}));

async function searchLibrary(input: Record<string, unknown> = {}) {
  process.env["SUPABASE_URL"] = "https://example.invalid";
  process.env["SUPABASE_PUBLISHABLE_KEY"] = "test-key";
  const { Route } = await import("../routes/api/public/catalog-products");
  const handlers = Route.options.server?.handlers as unknown as Record<string, (ctx: { request: Request }) => Promise<Response>>;
  const url = `https://app.invalid/api/public/catalog-products?input=${encodeURIComponent(JSON.stringify(input))}`;
  const response = await handlers["GET"]!({ request: new Request(url) });
  return { status: response.status, body: (await response.json()) as { products: Record<string, unknown>[]; nextOffset: number | null } };
}

describe("Products from the Rose AI library can be added to the shelf", () => {
  const sunscreen = { id: "0b5f6a52-3c7e-4c52-9f0c-0d4f5f2f1a11", name: "Daily Shield SPF 50", brand: "Solis", type: "spf" };
  const cream = { id: "7a2d9c1e-5b4f-4e0a-8c3d-2f1e0d9c8b7a", name: "Barrier Cream", brand: "Norra", type: "moisturiser" };

  it("Someone without an account gets the library's products with their name, brand and kind", async () => {
    libraryRows.rows = [
      { id: cream.id, name: "Barrier Cream", brand: "Norra", category: "redness_moisturizer", verification_status: "verified", normalized_key: "norrabarriercream", why: "For rosacea-prone skin" },
      { id: sunscreen.id, name: "Daily Shield SPF 50", brand: "Solis", category: "sunscreen", verification_status: "pending", normalized_key: "solisdailyshieldspf50" },
    ];
    const { status, body } = await searchLibrary();
    expect(status).toBe(200);
    expect(body.products).toEqual([
      { id: cream.id, name: "Barrier Cream", brand: "Norra", type: "moisturiser", checked: true },
      { id: sunscreen.id, name: "Daily Shield SPF 50", brand: "Solis", type: "spf", checked: false },
    ]);
  });

  it("A product Rose AI lists under two of its categories shows once in the library", async () => {
    libraryRows.rows = [
      { id: cream.id, name: "Barrier Cream", brand: "Norra", category: "moisturizer", verification_status: "verified", normalized_key: "norrabarriercream" },
      { id: sunscreen.id, name: "Barrier Cream", brand: "Norra", category: "rescue", verification_status: "verified", normalized_key: "norrabarriercream" },
    ];
    const { body } = await searchLibrary();
    expect(body.products.map((p) => p["name"])).toEqual(["Barrier Cream"]);
  });

  it("The library leaves makeup out and searches by name or brand", async () => {
    libraryRows.rows = [];
    libraryRows.filters = [];
    await searchLibrary({ q: "norra),id.gt.(0" });
    expect(libraryRows.filters).toContain("category!=complexion");
    expect(libraryRows.filters).toContain("name.ilike.%norra id gt 0%,brand.ilike.%norra id gt 0%");
  });

  it("A person who taps a library moisturiser finds it in both their morning and evening routines", () => {
    const state = addFromLibrary(emptyState, cream);
    expect(routineFor(state.products, "am").map((p) => p.name)).toEqual(["Barrier Cream"]);
    expect(routineFor(state.products, "pm").map((p) => p.name)).toEqual(["Barrier Cream"]);
    expect(isOnShelf(state, cream.id)).toBe(true);
  });

  it("A library sunscreen goes into the morning routine only", () => {
    const state = addFromLibrary(emptyState, sunscreen);
    expect(routineFor(state.products, "am")).toHaveLength(1);
    expect(routineFor(state.products, "pm")).toHaveLength(0);
  });

  it("Tapping the same library product twice keeps one copy on the shelf", () => {
    const state = addFromLibrary(addFromLibrary(emptyState, cream), cream);
    expect(state.products).toHaveLength(1);
  });

  it("A library product of a kind the app does not know is shelved as a treatment", () => {
    const state = addFromLibrary(emptyState, { ...cream, type: "__unknown__" });
    expect(state.products[0]?.type).toBe("treatment");
  });
});

describe("A new person answers a short skin quiz before the app opens", () => {
  it("Someone opening the app for the first time is sent to the welcome and quiz", () => {
    expect(needsWelcome(sampleState(new Date(2026, 11, 21)))).toBe(true);
  });

  it("A person who answers skin type, goals and budget gets into the app with those answers kept", () => {
    const result = saveProfile(emptyState, { skinType: "dry", goals: ["glow", "hydration"], budget: "under50" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(needsWelcome(result.state)).toBe(false);
    expect(result.state.profile).toEqual({ skinType: "dry", goals: ["hydration", "glow"], budget: "under50" });
  });

  it("A person who picks no skin type is asked to choose one", () => {
    const result = saveProfile(emptyState, { skinType: null, goals: ["glow"], budget: "any" });
    expect(result).toEqual({ ok: false, error: "Choose your skin type." });
  });

  it("A person who picks no goal is asked to choose at least one", () => {
    const result = saveProfile(emptyState, { skinType: "oily", goals: [], budget: "any" });
    expect(result).toEqual({ ok: false, error: "Choose at least one goal." });
  });

  it("A person who picks no budget is asked to choose one", () => {
    const result = saveProfile(emptyState, { skinType: "oily", goals: ["calm"], budget: null });
    expect(result).toEqual({ ok: false, error: "Choose a monthly budget." });
  });

  it("A person who skips the quiz gets into the app without answers", () => {
    const state = skipQuiz(emptyState);
    expect(needsWelcome(state)).toBe(false);
    expect(state.profile).toBeUndefined();
  });

  it("Clearing the example products keeps the person's quiz answers", () => {
    const answered = saveProfile(sampleState(new Date(2026, 11, 21)), { skinType: "normal", goals: ["firmness"], budget: "under100" });
    expect(answered.ok).toBe(true);
    if (!answered.ok) return;
    const cleared = clearExamples(answered.state);
    expect(cleared.products).toHaveLength(0);
    expect(cleared.profile?.skinType).toBe("normal");
    expect(needsWelcome(cleared)).toBe(false);
  });
});
