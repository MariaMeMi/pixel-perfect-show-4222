import { describe, expect, it } from "vitest";

import {
  checkInFor,
  dayKey,
  emptyState,
  isRoutineComplete,
  periodForHour,
  progress,
  routineFor,
  saveCheckIn,
  saveProduct,
  sampleState,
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
