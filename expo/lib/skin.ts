// RoseaSkin's rules: which products make up a routine, what counts as done, and the daily skin check-in.
// Pure logic with no React Native imports, so it is tested on its own.

export type Period = "am" | "pm";

export const PRODUCT_TYPES = ["cleanser", "toner", "serum", "treatment", "moisturiser", "spf", "oil"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const TYPE_LABEL: Record<ProductType, string> = {
  cleanser: "Cleanser",
  toner: "Toner",
  serum: "Serum",
  treatment: "Treatment",
  moisturiser: "Moisturiser",
  spf: "SPF",
  oil: "Oil",
};

export const CONCERNS = ["calm", "dry", "tight", "oily", "breakout", "redness", "dull"] as const;
export type Concern = (typeof CONCERNS)[number];

export const CONCERN_LABEL: Record<Concern, string> = {
  calm: "Calm",
  dry: "Dry",
  tight: "Tight",
  oily: "Oily",
  breakout: "Breakout",
  redness: "Redness",
  dull: "Dull",
};

export const FEEL_LABEL = ["Not rated", "Rough", "Unsettled", "Okay", "Good", "Great"] as const;

export interface Product {
  id: string;
  name: string;
  brand: string;
  type: ProductType;
  am: boolean;
  pm: boolean;
}

export interface CheckIn {
  /** Local day, "2026-12-21": one check-in per day. */
  day: string;
  /** 1 (rough) to 5 (great). */
  feel: number;
  concerns: Concern[];
  note: string;
  /** A saved photo's file name on the phone, or its address in the browser. */
  photo?: string;
}

export const SKIN_TYPES = ["oily", "dry", "combination", "normal", "sensitive"] as const;
export type SkinType = (typeof SKIN_TYPES)[number];
export const SKIN_TYPE_LABEL: Record<SkinType, { name: string; hint: string }> = {
  oily: { name: "Oily", hint: "Shiny by midday, visible pores." },
  dry: { name: "Dry", hint: "Tight or flaky, drinks up moisturiser." },
  combination: { name: "Combination", hint: "Oily forehead, nose and chin, drier cheeks." },
  normal: { name: "Normal", hint: "Balanced, rarely tight or shiny." },
  sensitive: { name: "Sensitive", hint: "Reacts easily to new products." },
};

export const GOALS = ["hydration", "glow", "evenTone", "calm", "breakouts", "firmness"] as const;
export type Goal = (typeof GOALS)[number];
export const GOAL_LABEL: Record<Goal, string> = {
  hydration: "Hydration",
  glow: "Glow",
  evenTone: "Even tone",
  calm: "Calmer skin",
  breakouts: "Fewer breakouts",
  firmness: "Firmness",
};

export const BUDGETS = ["under25", "under50", "under100", "any"] as const;
export type Budget = (typeof BUDGETS)[number];
export const BUDGET_LABEL: Record<Budget, string> = {
  under25: "Up to $25",
  under50: "$25 – $50",
  under100: "$50 – $100",
  any: "No set budget",
};

export interface SkinProfile {
  skinType: SkinType;
  goals: Goal[];
  /** What the person wants to spend on skincare a month. */
  budget: Budget;
}

/** One part of a face scan, as the server sends it. */
export interface ScanArea {
  key: string;
  label: string;
  /** 0 to 100; higher looks better. */
  score: number;
  note: string;
}

/** A face scan's result, kept on the phone. */
export interface SkinScan {
  id: string;
  /** When it was taken, as an ISO date and time. */
  at: string;
  score: number;
  summary: string;
  areas: ScanArea[];
  tips: string[];
  photo?: string;
}

export interface SkinState {
  products: Product[];
  /** Product ids ticked off, by local day and routine. */
  done: Record<string, { am: string[]; pm: string[] }>;
  checkins: CheckIn[];
  /** True while the example products and entries are still in. */
  sample: boolean;
  /** True once the welcome and skin quiz are finished or skipped. */
  onboarded?: boolean;
  /** The skin quiz answers; absent when the quiz was skipped. */
  profile?: SkinProfile;
  /** Face scans, newest first. Absent until the first one. */
  scans?: SkinScan[];
}

export const emptyState: SkinState = { products: [], done: {}, checkins: [], sample: false };

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function addDays(d: Date, days: number): Date {
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

/** The routine a person is most likely doing at this hour: morning until 3 pm, evening after. */
export function periodForHour(hour: number): Period {
  return hour >= 4 && hour < 15 ? "am" : "pm";
}

/** A routine's products in the order skincare is layered: thinnest first, sunscreen or oil last. */
export function routineFor(products: readonly Product[], period: Period): Product[] {
  return products
    .filter((p) => p[period])
    .sort((a, b) => PRODUCT_TYPES.indexOf(a.type) - PRODUCT_TYPES.indexOf(b.type));
}

export function doneIds(state: SkinState, day: string, period: Period): string[] {
  return state.done[day]?.[period] ?? [];
}

export function isStepDone(state: SkinState, day: string, period: Period, productId: string): boolean {
  return doneIds(state, day, period).includes(productId);
}

export function toggleStep(state: SkinState, day: string, period: Period, productId: string): SkinState {
  const current = state.done[day] ?? { am: [], pm: [] };
  const ids = current[period];
  const next = ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId];
  return { ...state, done: { ...state.done, [day]: { ...current, [period]: next } } };
}

/** Steps ticked out of the routine's steps today; products removed from the shelf no longer count. */
export function progress(state: SkinState, day: string, period: Period): { done: number; total: number } {
  const routine = routineFor(state.products, period);
  const ticked = doneIds(state, day, period);
  return { done: routine.filter((p) => ticked.includes(p.id)).length, total: routine.length };
}

export function isRoutineComplete(state: SkinState, day: string, period: Period): boolean {
  const { done, total } = progress(state, day, period);
  return total > 0 && done === total;
}

/** How a day went: both routines finished, some of it done, or nothing. */
export function dayStatus(state: SkinState, day: string): "full" | "part" | "none" {
  const am = progress(state, day, "am");
  const pm = progress(state, day, "pm");
  const routines = [am, pm].filter((r) => r.total > 0);
  if (routines.length > 0 && routines.every((r) => r.done === r.total)) return "full";
  return am.done + pm.done > 0 ? "part" : "none";
}

/** Days in a row with at least one finished routine, counting back from today (or yesterday, if today isn't done yet). */
export function streak(state: SkinState, today: Date): number {
  const finished = (d: Date) => {
    const key = dayKey(d);
    return isRoutineComplete(state, key, "am") || isRoutineComplete(state, key, "pm");
  };
  let day = finished(today) ? today : addDays(today, -1);
  let count = 0;
  while (finished(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}

/** The seven days ending today, oldest first. */
export function lastSevenDays(today: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
}

export function checkInFor(state: SkinState, day: string): CheckIn | undefined {
  return state.checkins.find((c) => c.day === day);
}

export type SaveResult<T> = { ok: true; state: SkinState; value: T } | { ok: false; error: string };

/** Saves the day's check-in; a second one on the same day replaces the first. */
export function saveCheckIn(
  state: SkinState,
  input: { day: string; feel: number; concerns: readonly Concern[]; note: string; photo?: string | undefined },
): SaveResult<CheckIn> {
  if (!Number.isInteger(input.feel) || input.feel < 1 || input.feel > 5) {
    return { ok: false, error: "Choose how your skin feels first." };
  }
  const entry: CheckIn = {
    day: input.day,
    feel: input.feel,
    concerns: CONCERNS.filter((c) => input.concerns.includes(c)),
    note: input.note.trim(),
    ...(input.photo ? { photo: input.photo } : {}),
  };
  const checkins = [...state.checkins.filter((c) => c.day !== input.day), entry].sort((a, b) =>
    a.day < b.day ? 1 : -1,
  );
  return { ok: true, state: { ...state, checkins }, value: entry };
}

export function deleteCheckIn(state: SkinState, day: string): SkinState {
  return { ...state, checkins: state.checkins.filter((c) => c.day !== day) };
}

/** Adds a product, or updates the one with the same id. A product needs a name and at least one routine. */
export function saveProduct(
  state: SkinState,
  input: { id: string; name: string; brand: string; type: ProductType; am: boolean; pm: boolean },
): SaveResult<Product> {
  const name = input.name.trim().replace(/\s+/g, " ");
  if (!name) return { ok: false, error: "Give the product a name." };
  if (!input.am && !input.pm) return { ok: false, error: "Choose morning, evening or both." };
  const product: Product = { ...input, name, brand: input.brand.trim().replace(/\s+/g, " ") };
  const exists = state.products.some((p) => p.id === product.id);
  const products = exists
    ? state.products.map((p) => (p.id === product.id ? product : p))
    : [...state.products, product];
  return { ok: true, state: { ...state, products }, value: product };
}

/** True until the welcome and skin quiz are finished or skipped; the app opens on them. */
export function needsWelcome(state: SkinState): boolean {
  return !state.onboarded;
}

/** Saves the skin quiz: a skin type, at least one goal and a budget. */
export function saveProfile(
  state: SkinState,
  input: { skinType: SkinType | null; goals: readonly Goal[]; budget: Budget | null },
): SaveResult<SkinProfile> {
  if (!input.skinType) return { ok: false, error: "Choose your skin type." };
  const goals = GOALS.filter((g) => input.goals.includes(g));
  if (goals.length === 0) return { ok: false, error: "Choose at least one goal." };
  if (!input.budget) return { ok: false, error: "Choose a monthly budget." };
  const profile: SkinProfile = { skinType: input.skinType, goals, budget: input.budget };
  return { ok: true, state: { ...state, onboarded: true, profile }, value: profile };
}

/** Opens the app without answers; the quiz stays available from Home. */
export function skipQuiz(state: SkinState): SkinState {
  return { ...state, onboarded: true };
}

/** Removes the example products and entries, keeping the person's quiz answers and their own scans. */
export function clearExamples(state: SkinState): SkinState {
  return {
    ...emptyState,
    ...(state.onboarded ? { onboarded: true } : {}),
    ...(state.profile ? { profile: state.profile } : {}),
    ...(state.scans ? { scans: state.scans } : {}),
  };
}

/** Face scans, newest first. */
export function scansOf(state: SkinState): SkinScan[] {
  return state.scans ?? [];
}

export function latestScan(state: SkinState): SkinScan | undefined {
  return scansOf(state)[0];
}

/** Keeps a finished scan on the phone, newest first. */
export function saveScan(state: SkinState, scan: SkinScan): SkinState {
  const scans = [...scansOf(state).filter((s) => s.id !== scan.id), scan].sort((a, b) => (a.at < b.at ? 1 : -1));
  return { ...state, scans };
}

export function deleteScan(state: SkinState, id: string): SkinState {
  return { ...state, scans: scansOf(state).filter((s) => s.id !== id) };
}

/** The word shown beside a skin score. */
export function scoreWord(score: number): string {
  if (score >= 85) return "Great";
  if (score >= 70) return "Good";
  if (score >= 50) return "Fair";
  return "Needs care";
}

/** How far a scan's score moved from the scan before it; null for the first scan. */
export function scoreChange(state: SkinState, id: string): number | null {
  const scans = scansOf(state);
  const index = scans.findIndex((s) => s.id === id);
  const current = scans[index];
  const earlier = scans[index + 1];
  return current && earlier ? current.score - earlier.score : null;
}

/** A product from Rose AI's library, as the phone receives it. */
export interface LibraryItem {
  id: string;
  name: string;
  brand: string;
  /** A kind this version of the app does not know arrives as any other text and is shelved as a treatment. */
  type: string;
}

export const libraryProductId = (libraryId: string) => `lib-${libraryId}`;

export function isOnShelf(state: SkinState, libraryId: string): boolean {
  return state.products.some((p) => p.id === libraryProductId(libraryId));
}

/** Puts a library product on the shelf once: sunscreen in the morning only, everything else morning and evening. */
export function addFromLibrary(state: SkinState, item: LibraryItem): SkinState {
  if (isOnShelf(state, item.id)) return state;
  const type = (PRODUCT_TYPES as readonly string[]).includes(item.type) ? (item.type as ProductType) : "treatment";
  const result = saveProduct(state, {
    id: libraryProductId(item.id),
    name: item.name,
    brand: item.brand,
    type,
    am: true,
    pm: type !== "spf",
  });
  return result.ok ? result.state : state;
}

export function deleteProduct(state: SkinState, id: string): SkinState {
  return { ...state, products: state.products.filter((p) => p.id !== id) };
}

/** Example products and three weeks of entries, so nothing opens empty; cleared in one action. */
export function sampleState(today: Date): SkinState {
  const products: Product[] = [
    { id: "s-cleanser", name: "Gentle Gel Cleanser", brand: "Norra", type: "cleanser", am: true, pm: true },
    { id: "s-vitc", name: "Vitamin C 10% Serum", brand: "Lumen Lab", type: "serum", am: true, pm: false },
    { id: "s-cream", name: "Barrier Cream", brand: "Norra", type: "moisturiser", am: true, pm: true },
    { id: "s-spf", name: "Daily Fluid SPF 50", brand: "Solis", type: "spf", am: true, pm: false },
    { id: "s-retinal", name: "Retinal 0.05% Night Serum", brand: "Lumen Lab", type: "treatment", am: false, pm: true },
    { id: "s-oil", name: "Squalane Oil", brand: "Field Notes", type: "oil", am: false, pm: true },
  ];
  const am = routineFor(products, "am").map((p) => p.id);
  const pm = routineFor(products, "pm").map((p) => p.id);
  const done: SkinState["done"] = {};
  // Off days and half-done evenings, as a real three weeks would have.
  const skipped = new Set([6, 12, 13, 19]);
  const halfEvening = new Set([3, 9, 16]);
  for (let back = 21; back >= 1; back -= 1) {
    if (skipped.has(back)) continue;
    done[dayKey(addDays(today, -back))] = { am, pm: halfEvening.has(back) ? pm.slice(0, 2) : pm };
  }
  // Today is already part-way through.
  done[dayKey(today)] = { am: am.slice(0, 2), pm: [] };

  const entries: [back: number, feel: number, concerns: Concern[], note: string][] = [
    [1, 4, ["calm"], "Barely any tightness after cleansing."],
    [2, 4, ["calm"], ""],
    [4, 3, ["dry"], "Heating on all day. Cheeks felt dry by evening."],
    [5, 3, ["dry", "tight"], ""],
    [7, 2, ["breakout"], "Two spots on my chin. Skipped the retinal."],
    [8, 3, ["breakout", "oily"], ""],
    [10, 4, ["calm"], "Good skin day."],
    [11, 4, [], ""],
    [14, 3, ["dull"], "Late night, looked tired."],
    [15, 2, ["tight", "redness"], "First week on the retinal. A bit much."],
    [17, 3, ["dry"], ""],
    [20, 3, ["oily"], "Started the new routine."],
  ];
  const checkins: CheckIn[] = entries.map(([back, feel, concerns, note]) => ({
    day: dayKey(addDays(today, -back)),
    feel,
    concerns,
    note,
  }));
  return { products, done, checkins, sample: true };
}
