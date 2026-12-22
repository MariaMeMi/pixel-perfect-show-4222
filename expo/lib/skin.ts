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

export type IngredientFlag = "none" | "moderate" | "high";

/** A product's ingredient check, kept on the phone. */
export interface ProductCheck {
  id: string;
  /** When it was checked, as an ISO date and time. */
  at: string;
  productName: string;
  brand: string;
  summary: string;
  ingredients: { name: string; flag: IngredientFlag; reason: string }[];
  /** Where the ingredient list came from. */
  source: "barcode" | "label";
  barcode?: string;
}

export interface SkinState {
  products: Product[];
  /** Product ids ticked off, by local day and routine. */
  done: Record<string, { am: string[]; pm: string[] }>;
  checkins: CheckIn[];
  /** True on phones that still hold the example products and entries earlier versions opened with. */
  sample: boolean;
  /** True once the welcome and skin quiz are finished or skipped. */
  onboarded?: boolean;
  /** The skin quiz answers; absent when the quiz was skipped. */
  profile?: SkinProfile;
  /** Face scans, newest first. Absent until the first one. */
  scans?: SkinScan[];
  /** When the person agreed to their selfie being sent to the outside AI service; absent until they do. */
  scanConsent?: string;
  /** Product ingredient checks, newest first. Absent until the first one. */
  productChecks?: ProductCheck[];
  /** Library products bookmarked to come back to, newest first. */
  saved?: LibraryItem[];
  /** The person's own ratings of products on their shelf. */
  reviews?: ProductReview[];
  /** The two product checks last compared, by id. */
  compared?: { a: string; b: string };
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

/** True when finishing the quiz should lead on to a first skin photo: only for a new person who has no scan yet. */
export function shouldOfferFirstScan(state: SkinState): boolean {
  return !state.onboarded && (state.scans ?? []).length === 0;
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
    ...(state.scanConsent ? { scanConsent: state.scanConsent } : {}),
    ...(state.productChecks ? { productChecks: state.productChecks } : {}),
    ...(state.saved ? { saved: state.saved } : {}),
  };
}

/** True once the person has agreed to their selfie being sent for a scan. */
export function hasScanConsent(state: SkinState): boolean {
  return Boolean(state.scanConsent);
}

/** Records or withdraws the person's agreement to send selfies for scans. */
export function setScanConsent(state: SkinState, agreed: boolean, now: Date): SkinState {
  const { scanConsent: _was, ...rest } = state;
  return agreed ? { ...rest, scanConsent: now.toISOString() } : rest;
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

/** The digits under a retail barcode (8 to 14 of them), or null when the text isn't one. Spaces and dashes are ignored. */
export function barcodeFrom(text: string): string | null {
  const digits = text.replace(/[\s-]/g, "");
  return /^\d{8,14}$/.test(digits) ? digits : null;
}

const MAX_PRODUCT_CHECKS = 50;

/** Product checks, newest first. */
export function productChecksOf(state: SkinState): ProductCheck[] {
  return state.productChecks ?? [];
}

/** Keeps a finished product check on the phone, newest first; a product checked again by barcode replaces its older check. */
export function saveProductCheck(state: SkinState, check: ProductCheck): SkinState {
  const others = productChecksOf(state).filter((c) => c.id !== check.id && !(check.barcode && c.barcode === check.barcode));
  const productChecks = [...others, check].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, MAX_PRODUCT_CHECKS);
  return { ...state, productChecks };
}

export function deleteProductCheck(state: SkinState, id: string): SkinState {
  return { ...state, productChecks: productChecksOf(state).filter((c) => c.id !== id) };
}

/** A check's ingredients with the ones worth a look first, strongest first, each group in label order. */
export function ingredientsToShow(check: ProductCheck): ProductCheck["ingredients"] {
  const rank = { high: 0, moderate: 1, none: 2 } as const;
  return check.ingredients.map((item, i) => ({ item, i })).sort((a, b) => rank[a.item.flag] - rank[b.item.flag] || a.i - b.i).map(({ item }) => item);
}

/** The one-line verdict shown for a product check. */
export function checkVerdict(check: ProductCheck): string {
  const flagged = check.ingredients.filter((i) => i.flag !== "none").length;
  const total = check.ingredients.length;
  if (flagged === 0) return `Nothing to flag in ${total} ingredient${total === 1 ? "" : "s"}`;
  return `${flagged} of ${total} ingredient${total === 1 ? "" : "s"} to look at`;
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

/**
 * Puts a suggested routine on the shelf: each product joins the morning and evening routines it was suggested for.
 * The person's own products stay, and a product already on the shelf keeps the routines it was in.
 */
export function applyRoutine(state: SkinState, routine: { morning: readonly LibraryItem[]; evening: readonly LibraryItem[] }): SkinState {
  let next = state;
  const all = [...routine.morning, ...routine.evening.filter((e) => !routine.morning.some((m) => m.id === e.id))];
  for (const item of all) {
    const id = libraryProductId(item.id);
    const had = next.products.find((p) => p.id === id);
    const type = (PRODUCT_TYPES as readonly string[]).includes(item.type) ? (item.type as ProductType) : "treatment";
    const result = saveProduct(next, {
      id,
      name: had?.name ?? item.name,
      brand: had?.brand ?? item.brand,
      type: had?.type ?? type,
      am: Boolean(had?.am) || routine.morning.some((m) => m.id === item.id),
      pm: Boolean(had?.pm) || routine.evening.some((e) => e.id === item.id),
    });
    if (result.ok) next = result.state;
  }
  return next;
}

export function deleteProduct(state: SkinState, id: string): SkinState {
  return { ...state, products: state.products.filter((p) => p.id !== id) };
}

/** Library products the person bookmarked, newest first. */
export function savedOf(state: SkinState): LibraryItem[] {
  return state.saved ?? [];
}

export function isSaved(state: SkinState, libraryId: string): boolean {
  return savedOf(state).some((p) => p.id === libraryId);
}

/** Bookmarks a library product, or removes the bookmark. Saving does not put it in a routine. */
export function toggleSaved(state: SkinState, item: LibraryItem): SkinState {
  const others = savedOf(state).filter((p) => p.id !== item.id);
  const saved = isSaved(state, item.id) ? others : [{ id: item.id, name: item.name, brand: item.brand, type: item.type }, ...others];
  return { ...state, saved };
}

/** The person's own rating of a product on their shelf. */
export interface ProductReview {
  productId: string;
  /** 1 (didn't work) to 5 (love it). */
  stars: number;
  note: string;
  /** When it was last changed, as an ISO date and time. */
  at: string;
}

export const STAR_LABEL = ["Not rated", "Didn't work for me", "Not great", "Okay", "Good", "Love it"] as const;

const MAX_REVIEW_NOTE = 500;

/** Reviews of products still on the shelf, newest first. */
export function reviewsOf(state: SkinState): ProductReview[] {
  return (state.reviews ?? []).filter((r) => state.products.some((p) => p.id === r.productId)).sort((a, b) => (a.at < b.at ? 1 : -1));
}

export function reviewFor(state: SkinState, productId: string): ProductReview | undefined {
  return reviewsOf(state).find((r) => r.productId === productId);
}

/** Saves a rating of 1 to 5 stars, with an optional note, for a product on the shelf; a second review replaces the first. */
export function saveReview(state: SkinState, input: { productId: string; stars: number; note: string }, now: Date): SaveResult<ProductReview> {
  if (!state.products.some((p) => p.id === input.productId)) return { ok: false, error: "Add the product to your shelf first." };
  if (!Number.isInteger(input.stars) || input.stars < 1 || input.stars > 5) return { ok: false, error: "Choose a star rating first." };
  const review: ProductReview = {
    productId: input.productId,
    stars: input.stars,
    note: input.note.trim().slice(0, MAX_REVIEW_NOTE),
    at: now.toISOString(),
  };
  const reviews = [review, ...(state.reviews ?? []).filter((r) => r.productId !== input.productId)];
  return { ok: true, state: { ...state, reviews }, value: review };
}

export function deleteReview(state: SkinState, productId: string): SkinState {
  return { ...state, reviews: (state.reviews ?? []).filter((r) => r.productId !== productId) };
}

/** Two checked products side by side. */
export interface Comparison {
  flaggedA: number;
  flaggedB: number;
  /** Which product has fewer ingredients to look at. */
  fewer: "a" | "b" | "same";
  /** Ingredient names, as the first product's label writes them. */
  shared: string[];
  onlyA: string[];
  onlyB: string[];
}

const ingredientKey = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");

/** Compares two product checks: flagged ingredients in each, what both contain and what only one does. */
export function compareChecks(a: ProductCheck, b: ProductCheck): Comparison {
  const inA = new Set(a.ingredients.map((i) => ingredientKey(i.name)));
  const inB = new Set(b.ingredients.map((i) => ingredientKey(i.name)));
  const flaggedA = a.ingredients.filter((i) => i.flag !== "none").length;
  const flaggedB = b.ingredients.filter((i) => i.flag !== "none").length;
  return {
    flaggedA,
    flaggedB,
    fewer: flaggedA === flaggedB ? "same" : flaggedA < flaggedB ? "a" : "b",
    shared: a.ingredients.filter((i) => inB.has(ingredientKey(i.name))).map((i) => i.name),
    onlyA: a.ingredients.filter((i) => !inB.has(ingredientKey(i.name))).map((i) => i.name),
    onlyB: b.ingredients.filter((i) => !inA.has(ingredientKey(i.name))).map((i) => i.name),
  };
}

/** Remembers the pair being compared. */
export function setCompared(state: SkinState, a: string, b: string): SkinState {
  return { ...state, compared: { a, b } };
}

/** The pair to compare: the one last chosen while both checks still exist, else the two newest checks; null with fewer than two. */
export function comparedChecks(state: SkinState): [ProductCheck, ProductCheck] | null {
  const checks = productChecksOf(state);
  const a = checks.find((c) => c.id === state.compared?.a);
  const b = checks.find((c) => c.id === state.compared?.b);
  if (a && b && a.id !== b.id) return [a, b];
  const [first, second] = checks;
  return first && second ? [first, second] : null;
}

/** Ready-made routines by goal. "foryou" follows the person's own quiz answers. */
export const ROUTINE_STARTERS: readonly { key: string; title: string; who: string; blurb: string; goals: readonly Goal[] }[] = [
  { key: "foryou", title: "Picked for you", who: "From your skin quiz", blurb: "A routine built around your own skin type, goals and budget.", goals: [] },
  { key: "clear", title: "Clear and balance", who: "Breakout-prone skin", blurb: "Light steps that keep skin clean without weighing it down.", goals: ["breakouts"] },
  { key: "firm", title: "Firm and restore", who: "Mature skin", blurb: "A firming serum at night, with moisture and sunscreen by day.", goals: ["firmness"] },
  { key: "bright", title: "Glow and even tone", who: "Dull or uneven skin", blurb: "An antioxidant serum each morning under your sunscreen.", goals: ["glow", "evenTone"] },
  { key: "calm", title: "Calm and soothe", who: "Easily upset skin", blurb: "Gentle, soothing steps that look after your skin's barrier.", goals: ["calm"] },
  { key: "hydrate", title: "Deep hydration", who: "Dry or tight skin", blurb: "Moisture-first steps for skin that drinks everything up.", goals: ["hydration"] },
];

/**
 * The answers a starter's routine is built from. A goal starter works without the quiz (normal skin, no set budget);
 * "Picked for you" needs the quiz, so it is null without one, as is a starter this version does not know.
 */
export function starterAnswers(profile: SkinProfile | undefined, key: string): SkinProfile | null {
  const starter = ROUTINE_STARTERS.find((s) => s.key === key);
  if (!starter) return null;
  if (starter.key === "foryou") return profile ?? null;
  return { skinType: profile?.skinType ?? "normal", goals: [...starter.goals], budget: profile?.budget ?? "any" };
}
