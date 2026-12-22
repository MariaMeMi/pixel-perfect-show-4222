import { describe, expect, it, vi } from "vitest";

import {
  addFromLibrary,
  compareChecks,
  comparedChecks,
  deleteProduct,
  deleteReview,
  isSaved,
  reviewFor,
  reviewsOf,
  ROUTINE_STARTERS,
  savedOf,
  saveReview,
  setCompared,
  starterAnswers,
  toggleSaved,
  applyRoutine,
  barcodeFrom,
  checkVerdict,
  ingredientsToShow,
  type ProductCheck,
  productChecksOf,
  saveProductCheck,
  checkInFor,
  clearExamples,
  dayKey,
  deleteScan,
  latestScan,
  saveScan,
  scansOf,
  scoreChange,
  scoreWord,
  type SkinScan,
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
  setScanConsent,
  hasScanConsent,
  shouldOfferFirstScan,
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

});

// The library feed's database rows, standing in for Rose AI's product table.
const libraryRows = vi.hoisted(() => ({
  rows: [] as { id: string; name: string; brand: string; category: string; verification_status: string; normalized_key: string; why?: string }[],
  filters: [] as string[],
}));

// The face scan's stand-ins: who is signed in, whether they have scans left, and what the AI answers.
const SIGNED_IN = "signed.in.token";
const scanWorld = vi.hoisted(() => ({ reply: "", calls: 0, allowed: true }));
// What the public barcode database answers in the product check tests.
const barcodeWorld = vi.hoisted(() => ({ product: null as null | { product_name: string; brands: string; ingredients_text: string }, asked: [] as string[] }));
vi.mock("@/lib/product-lookup.server", () => ({
  lookUpBarcode: async (barcode: string) => {
    barcodeWorld.asked.push(barcode);
    const p = barcodeWorld.product;
    return p ? { name: p.product_name, brand: p.brands, ingredients: p.ingredients_text } : null;
  },
}));

vi.mock("@lovable.dev/ai-gateway", () => ({
  GatewayError: class GatewayError extends Error {},
  streamResponse: async () => {
    scanWorld.calls += 1;
    return (async function* () {
      yield { type: "response.output_text.delta", delta: scanWorld.reply };
    })();
  },
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    auth: { getUser: async () => ({ data: { user: { id: "user-1" } } }) },
    rpc: async () => ({ data: scanWorld.allowed, error: null }),
  },
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      getClaims: async (token: string) =>
        token === "signed.in.token" ? { data: { claims: { sub: "user-1" } }, error: null } : { data: null, error: new Error("bad token") },
    },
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
    expect(needsWelcome(emptyState)).toBe(true);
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
    const answered = saveProfile(add({ ...emptyState, sample: true }, "s-cleanser", "Gentle Gel Cleanser", "cleanser", true, true), { skinType: "normal", goals: ["firmness"], budget: "under100" });
    expect(answered.ok).toBe(true);
    if (!answered.ok) return;
    const cleared = clearExamples(answered.state);
    expect(cleared.products).toHaveLength(0);
    expect(cleared.profile?.skinType).toBe("normal");
    expect(needsWelcome(cleared)).toBe(false);
  });
});

const SELFIE = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";

async function scanFace(token?: string, agreed = true) {
  process.env["SUPABASE_URL"] = "https://example.invalid";
  process.env["SUPABASE_PUBLISHABLE_KEY"] = "test-key";
  const { Route } = await import("../routes/api/public/skin-scan");
  const handlers = Route.options.server?.handlers as unknown as Record<string, (ctx: { request: Request }) => Promise<Response>>;
  const response = await handlers["POST"]!({
    request: new Request("https://app.invalid/api/public/skin-scan", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ ...(agreed ? { consent: true } : {}), image: SELFIE, skinType: "dry", goals: ["hydration"] }),
    }),
  });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

const reading = (scores: number[]) =>
  JSON.stringify({
    face_visible: true,
    summary: "Your skin looks comfortable today.",
    areas: ["hydration", "texture", "tone", "clarity", "radiance"].map((key, i) => ({ key, score: scores[i], note: "Looks even." })),
    tips: ["Wear sunscreen every morning."],
  });

describe("A new person is asked for a skin photo at the end of the welcome", () => {
  it("A new person finishing the quiz is offered a first skin photo", () => {
    expect(shouldOfferFirstScan(emptyState)).toBe(true);
  });

  it("A person changing their quiz answers later isn't asked for a photo again", () => {
    const result = saveProfile(emptyState, { skinType: "dry", goals: ["hydration"], budget: "any" });
    if (!result.ok) throw new Error(result.error);
    expect(shouldOfferFirstScan(result.state)).toBe(false);
  });

  it("A person who skipped the welcome isn't asked for a photo when they answer the quiz later", () => {
    expect(shouldOfferFirstScan(skipQuiz(emptyState))).toBe(false);
  });
});

describe("A signed-in person can scan their face for a skin score", () => {
  const scan = (id: string, at: string, score: number): SkinScan => ({ id, at, score, summary: "", areas: [], tips: [] });

  it("Someone who isn't signed in can't run a skin scan", async () => {
    scanWorld.calls = 0;
    const { status } = await scanFace();
    expect(status).toBe(401);
    expect(scanWorld.calls).toBe(0);
  });

  it("A signed-in person who hasn't agreed to send their selfie gets no scan, and the selfie isn't read", async () => {
    scanWorld.allowed = true;
    scanWorld.calls = 0;
    const { status } = await scanFace(SIGNED_IN, false);
    expect(status).toBe(400);
    expect(scanWorld.calls).toBe(0);
  });

  it("A person's agreement to send selfies is remembered, and can be withdrawn", () => {
    const agreed = setScanConsent(emptyState, true, new Date(2026, 11, 21));
    expect(hasScanConsent(emptyState)).toBe(false);
    expect(hasScanConsent(agreed)).toBe(true);
    expect(hasScanConsent(clearExamples(agreed))).toBe(true);
    expect(hasScanConsent(setScanConsent(agreed, false, new Date(2026, 11, 22)))).toBe(false);
  });

  it("A signed-in person gets a skin score that is the average of the five areas", async () => {
    scanWorld.allowed = true;
    scanWorld.reply = reading([80, 70, 60, 90, 75]);
    const { status, body } = await scanFace(SIGNED_IN);
    expect(status).toBe(200);
    expect(body["score"]).toBe(75);
    expect((body["areas"] as { label: string; score: number }[]).map((a) => `${a.label} ${a.score}`)).toEqual([
      "Hydration 80",
      "Texture 70",
      "Even tone 60",
      "Clarity 90",
      "Radiance 75",
    ]);
    expect(body["tips"]).toEqual(["Wear sunscreen every morning."]);
  });

  it("A signed-in person whose photo shows no face is asked to try again", async () => {
    scanWorld.allowed = true;
    scanWorld.reply = JSON.stringify({ face_visible: false, summary: "", areas: [], tips: [] });
    const { status, body } = await scanFace(SIGNED_IN);
    expect(status).toBe(422);
    expect(body["error"]).toMatch(/couldn't see a face/);
  });

  it("A person who has used up today's scans is told to come back tomorrow, and no scan runs", async () => {
    scanWorld.allowed = false;
    scanWorld.calls = 0;
    const { status, body } = await scanFace(SIGNED_IN);
    scanWorld.allowed = true;
    expect(status).toBe(429);
    expect(body["error"]).toMatch(/tomorrow/);
    expect(scanWorld.calls).toBe(0);
  });

  it("A new scan goes to the top of the person's history and shows how the score moved", () => {
    let state = saveScan(emptyState, scan("a", "2026-12-20T09:00:00.000Z", 68));
    state = saveScan(state, scan("b", "2026-12-21T09:00:00.000Z", 74));
    expect(scansOf(state).map((s) => s.id)).toEqual(["b", "a"]);
    expect(latestScan(state)?.score).toBe(74);
    expect(scoreChange(state, "b")).toBe(6);
    expect(scoreChange(state, "a")).toBeNull();
    expect(scoreWord(74)).toBe("Good");
    expect(scoreWord(49)).toBe("Needs care");
  });

  it("A person who deletes a scan no longer sees it in their history", () => {
    const state = deleteScan(saveScan(emptyState, scan("a", "2026-12-20T09:00:00.000Z", 68)), "a");
    expect(scansOf(state)).toEqual([]);
  });

  it("Clearing the example products keeps the person's own scans", () => {
    const state = saveScan({ ...emptyState, sample: true }, scan("a", "2026-12-20T09:00:00.000Z", 68));
    expect(scansOf(clearExamples(state)).map((s) => s.id)).toEqual(["a"]);
  });
});

async function checkAProduct(body: Record<string, unknown>, token?: string) {
  process.env["SUPABASE_URL"] = "https://example.invalid";
  process.env["SUPABASE_PUBLISHABLE_KEY"] = "test-key";
  const { Route } = await import("../routes/api/public/product-check");
  const handlers = Route.options.server?.handlers as unknown as Record<string, (ctx: { request: Request }) => Promise<Response>>;
  const response = await handlers["POST"]!({
    request: new Request("https://app.invalid/api/public/product-check", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    }),
  });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

const ingredientReading = JSON.stringify({
  readable: true,
  product_name: "Name the AI made up",
  summary: "A gentle cleanser with one fragrance ingredient.",
  ingredients: [
    { name: "Aqua", flag: "none", reason: "ignored" },
    { name: "Glycerin", flag: "none", reason: "" },
    { name: "Parfum", flag: "high", reason: "Fragrance can irritate skin." },
    { name: "aqua", flag: "none", reason: "" },
  ],
});

describe("A signed-in person can check a product's ingredients by barcode or a photo of the label", () => {
  const KNOWN = { product_name: "Foaming Cleanser", brands: "Brand A", ingredients_text: "aqua, glycerin, parfum" };

  it("Someone who isn't signed in can't check a product", async () => {
    scanWorld.calls = 0;
    const { status } = await checkAProduct({ barcode: "3337875597197" });
    expect(status).toBe(401);
    expect(scanWorld.calls).toBe(0);
  });

  it("A signed-in person scanning a known barcode sees the product's name and which ingredients are worth a look", async () => {
    scanWorld.allowed = true;
    scanWorld.reply = ingredientReading;
    barcodeWorld.product = KNOWN;
    const { status, body } = await checkAProduct({ barcode: "3337875597197", skinType: "dry" }, SIGNED_IN);
    expect(status).toBe(200);
    expect(body["productName"]).toBe("Foaming Cleanser");
    expect(body["brand"]).toBe("Brand A");
    expect(body["total"]).toBe(3);
    expect(body["flaggedCount"]).toBe(1);
    expect(body["source"]).toBe("barcode");
  });

  it("A signed-in person scanning a barcode nobody knows is asked to photograph the ingredient list, and it doesn't use up a check", async () => {
    scanWorld.calls = 0;
    barcodeWorld.product = null;
    const { status, body } = await checkAProduct({ barcode: "12345678" }, SIGNED_IN);
    expect(status).toBe(404);
    expect(body["error"]).toMatch(/Photograph its ingredient list/);
    expect(scanWorld.calls).toBe(0);
  });

  it("A signed-in person photographing the ingredient list gets the same check", async () => {
    scanWorld.reply = ingredientReading;
    const { status, body } = await checkAProduct({ image: SELFIE }, SIGNED_IN);
    expect(status).toBe(200);
    expect(body["source"]).toBe("label");
    expect(body["flaggedCount"]).toBe(1);
  });

  it("A signed-in person whose photo shows no ingredient list is asked to try again", async () => {
    scanWorld.reply = JSON.stringify({ readable: false, product_name: "", summary: "", ingredients: [] });
    const { status, body } = await checkAProduct({ image: SELFIE }, SIGNED_IN);
    expect(status).toBe(422);
    expect(body["error"]).toMatch(/couldn't read an ingredient list/);
  });

  it("A person who has used up today's product checks is told to come back tomorrow, and nothing is read", async () => {
    barcodeWorld.product = KNOWN;
    scanWorld.allowed = false;
    scanWorld.calls = 0;
    const { status, body } = await checkAProduct({ barcode: "3337875597197" }, SIGNED_IN);
    scanWorld.allowed = true;
    expect(status).toBe(429);
    expect(body["error"]).toMatch(/tomorrow/);
    expect(scanWorld.calls).toBe(0);
  });

  it("A person typing a barcode with spaces is understood, and a number that is too short is refused", () => {
    expect(barcodeFrom("3 337875 597197")).toBe("3337875597197");
    expect(barcodeFrom("12345")).toBeNull();
    expect(barcodeFrom("abc12345678")).toBeNull();
  });

  it("A checked product is kept on the phone with the ingredients worth a look listed first", () => {
    const check: ProductCheck = {
      id: "c1",
      at: "2026-12-22T10:00:00.000Z",
      productName: "Foaming Cleanser",
      brand: "Brand A",
      summary: "",
      source: "barcode",
      barcode: "3337875597197",
      ingredients: [
        { name: "Aqua", flag: "none", reason: "" },
        { name: "Salicylic Acid", flag: "moderate", reason: "An exfoliating acid." },
        { name: "Parfum", flag: "high", reason: "Fragrance can irritate skin." },
      ],
    };
    const state = saveProductCheck(emptyState, check);
    expect(productChecksOf(state).map((c) => c.id)).toEqual(["c1"]);
    expect(checkVerdict(check)).toBe("2 of 3 ingredients to look at");
    expect(ingredientsToShow(check).map((i) => i.name)).toEqual(["Parfum", "Salicylic Acid", "Aqua"]);
    const again = saveProductCheck(state, { ...check, id: "c2", at: "2026-12-23T10:00:00.000Z" });
    expect(productChecksOf(again).map((c) => c.id)).toEqual(["c2"]);
  });
});

async function buildRoutine(answers: Record<string, unknown>) {
  process.env["SUPABASE_URL"] = "https://example.invalid";
  process.env["SUPABASE_PUBLISHABLE_KEY"] = "test-key";
  const { Route } = await import("../routes/api/public/routine-suggestion");
  const handlers = Route.options.server?.handlers as unknown as Record<string, (ctx: { request: Request }) => Promise<Response>>;
  const url = `https://app.invalid/api/public/routine-suggestion?input=${encodeURIComponent(JSON.stringify(answers))}`;
  const response = await handlers["GET"]!({ request: new Request(url) });
  return { status: response.status, body: (await response.json()) as { morning: { name: string; type: string }[]; evening: { name: string; type: string }[] } };
}

describe("A person can have a morning and evening routine built from their quiz answers", () => {
  const row = (n: number, name: string, category: string, extra: Record<string, unknown> = {}) => ({
    id: `00000000-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`,
    name,
    brand: "Brand",
    category,
    verification_status: "verified",
    normalized_key: name,
    ...extra,
  });
  const library = [
    row(1, "Gentle Wash", "cleanser", { price_tier: 1 }),
    row(2, "Luxury Wash", "cleanser", { price_tier: 3 }),
    row(3, "Light Gel Cream", "moisturizer", { price_tier: 1, concerns: ["light"] }),
    row(4, "Rich Barrier Cream", "moisturizer", { price_tier: 1, concerns: ["rich", "dryness", "barrier"] }),
    row(5, "Glow Serum", "antioxidant", { price_tier: 1 }),
    row(6, "Firming Serum", "anti_aging", { price_tier: 1 }),
    row(7, "Daily SPF 50", "sunscreen", { price_tier: 1 }),
    row(8, "Unchecked SPF", "sunscreen", { price_tier: 1, verification_status: "pending" }),
  ];

  it("A person with dry skin who wants glow gets cleanser, serum, a rich moisturiser and sunscreen in the morning", async () => {
    libraryRows.rows = library as never;
    const { status, body } = await buildRoutine({ skinType: "dry", goals: ["glow"], budget: "under25" });
    expect(status).toBe(200);
    expect(body.morning.map((p) => p.name)).toEqual(["Gentle Wash", "Glow Serum", "Rich Barrier Cream", "Daily SPF 50"]);
    expect(body.evening.map((p) => p.name)).toEqual(["Gentle Wash", "Rich Barrier Cream"]);
  });

  it("A person with oily skin who wants firmer skin gets a light moisturiser, and the firming serum in the evening only", async () => {
    libraryRows.rows = library as never;
    const { body } = await buildRoutine({ skinType: "oily", goals: ["firmness"], budget: "any" });
    expect(body.morning.map((p) => p.name)).toEqual(["Gentle Wash", "Light Gel Cream", "Daily SPF 50"]);
    expect(body.evening.map((p) => p.name)).toEqual(["Gentle Wash", "Firming Serum", "Light Gel Cream"]);
  });

  it("A person on the smallest budget isn't given the expensive cleanser, and never a product whose details are unchecked", async () => {
    libraryRows.rows = [library[1], library[0], library[7]] as never;
    const { body } = await buildRoutine({ skinType: "normal", goals: ["hydration"], budget: "under25" });
    expect(body.morning.map((p) => p.name)).toEqual(["Gentle Wash"]);
  });

  it("Using a built routine adds its steps to morning and evening and keeps the person's own products", () => {
    const mine = add(emptyState, "own", "My Night Oil", "oil", false, true);
    const wash = { id: "w", name: "Gentle Wash", brand: "Brand", type: "cleanser" };
    const spf = { id: "s", name: "Daily SPF 50", brand: "Brand", type: "spf" };
    const state = applyRoutine(mine, { morning: [wash, spf], evening: [wash] });
    expect(routineFor(state.products, "am").map((p) => p.name)).toEqual(["Gentle Wash", "Daily SPF 50"]);
    expect(routineFor(state.products, "pm").map((p) => p.name)).toEqual(["Gentle Wash", "My Night Oil"]);
    expect(applyRoutine(state, { morning: [wash, spf], evening: [wash] }).products).toHaveLength(3);
  });

  it("A person who skipped the quiz can start the Firm and restore routine and gets the firming serum in the evening", async () => {
    libraryRows.rows = library as never;
    const answers = starterAnswers(undefined, "firm");
    expect(answers).toEqual({ skinType: "normal", goals: ["firmness"], budget: "any" });
    const { status, body } = await buildRoutine({ ...answers });
    expect(status).toBe(200);
    expect(body.evening.map((p) => p.name)).toContain("Firming Serum");
    expect(body.morning.map((p) => p.name)).not.toContain("Firming Serum");
  });

  it("A person who took the quiz keeps their own skin type and budget when they pick the Glow and even tone starter", async () => {
    libraryRows.rows = library as never;
    const answers = starterAnswers({ skinType: "dry", goals: ["calm"], budget: "under25" }, "bright");
    expect(answers).toEqual({ skinType: "dry", goals: ["glow", "evenTone"], budget: "under25" });
    const { body } = await buildRoutine({ ...answers });
    expect(body.morning.map((p) => p.name)).toEqual(["Gentle Wash", "Glow Serum", "Rich Barrier Cream", "Daily SPF 50"]);
  });

  it("The Picked for you starter needs the quiz, and every other starter has at least one goal", () => {
    expect(starterAnswers(undefined, "foryou")).toBeNull();
    expect(starterAnswers(undefined, "nonsense")).toBeNull();
    for (const starter of ROUTINE_STARTERS.filter((s) => s.key !== "foryou")) {
      expect(starterAnswers(undefined, starter.key)?.goals.length).toBeGreaterThan(0);
    }
  });
});

describe("A person can save library products to come back to", () => {
  const serum = { id: "lib1", name: "Glow Serum", brand: "Brand", type: "serum" };
  const wash = { id: "lib2", name: "Gentle Wash", brand: "Brand", type: "cleanser" };

  it("A person who bookmarks two products sees the newest first, and neither joins a routine", () => {
    const state = toggleSaved(toggleSaved(emptyState, serum), wash);
    expect(savedOf(state).map((p) => p.name)).toEqual(["Gentle Wash", "Glow Serum"]);
    expect(isSaved(state, "lib1")).toBe(true);
    expect(state.products).toHaveLength(0);
  });

  it("A person who taps the bookmark again removes the product from their saved list", () => {
    const state = toggleSaved(toggleSaved(emptyState, serum), serum);
    expect(savedOf(state)).toEqual([]);
    expect(isSaved(state, "lib1")).toBe(false);
  });
});

describe("A person can rate and review the products on their shelf", () => {
  const now = new Date("2026-12-22T10:00:00.000Z");
  const shelf = add(emptyState, "p1", "Gentle Wash", "cleanser", true, true);

  it("A person who gives a product 4 stars and a note sees that review on the product", () => {
    const result = saveReview(shelf, { productId: "p1", stars: 4, note: "  No tightness after two weeks.  " }, now);
    if (!result.ok) throw new Error(result.error);
    expect(reviewFor(result.state, "p1")).toMatchObject({ stars: 4, note: "No tightness after two weeks." });
    expect(reviewsOf(result.state)).toHaveLength(1);
  });

  it("A person can't save a review without choosing a star rating", () => {
    expect(saveReview(shelf, { productId: "p1", stars: 0, note: "Nice" }, now)).toEqual({ ok: false, error: "Choose a star rating first." });
    expect(saveReview(shelf, { productId: "p1", stars: 6, note: "" }, now).ok).toBe(false);
  });

  it("A person who reviews the same product again replaces their earlier rating", () => {
    const first = saveReview(shelf, { productId: "p1", stars: 2, note: "" }, now);
    if (!first.ok) throw new Error(first.error);
    const second = saveReview(first.state, { productId: "p1", stars: 5, note: "" }, new Date("2026-12-23T10:00:00.000Z"));
    if (!second.ok) throw new Error(second.error);
    expect(reviewsOf(second.state).map((r) => r.stars)).toEqual([5]);
  });

  it("A person can't review a product that isn't on their shelf, and a removed review or product no longer counts", () => {
    expect(saveReview(shelf, { productId: "missing", stars: 3, note: "" }, now).ok).toBe(false);
    const saved = saveReview(shelf, { productId: "p1", stars: 3, note: "" }, now);
    if (!saved.ok) throw new Error(saved.error);
    expect(reviewsOf(deleteReview(saved.state, "p1"))).toEqual([]);
    expect(reviewsOf(deleteProduct(saved.state, "p1"))).toEqual([]);
  });
});

describe("A person can compare two checked products side by side", () => {
  const check = (id: string, at: string, productName: string, ingredients: ProductCheck["ingredients"]): ProductCheck => ({
    id,
    at,
    productName,
    brand: "Brand",
    summary: "",
    ingredients,
    source: "barcode",
  });
  const none = (name: string) => ({ name, flag: "none" as const, reason: "" });
  const high = (name: string) => ({ name, flag: "high" as const, reason: "Fragrance" });
  const cream = check("c1", "2026-12-20T10:00:00.000Z", "Rich Cream", [none("Aqua"), none("Glycerin"), high("Parfum")]);
  const gel = check("c2", "2026-12-21T10:00:00.000Z", "Light Gel", [none("AQUA"), none("Niacinamide")]);
  const wash = check("c3", "2026-12-22T10:00:00.000Z", "Gentle Wash", [none("Aqua")]);

  it("A person comparing a fragranced cream with a plain gel sees the gel has fewer ingredients to look at, and what each shares", () => {
    const diff = compareChecks(cream, gel);
    expect(diff).toMatchObject({ flaggedA: 1, flaggedB: 0, fewer: "b" });
    expect(diff.shared).toEqual(["Aqua"]);
    expect(diff.onlyA).toEqual(["Glycerin", "Parfum"]);
    expect(diff.onlyB).toEqual(["Niacinamide"]);
  });

  it("Two products with the same number of flagged ingredients are shown as equal", () => {
    expect(compareChecks(gel, wash).fewer).toBe("same");
  });

  it("A person with one checked product has nothing to compare; with three, the two newest are compared until they choose a pair", () => {
    expect(comparedChecks(saveProductCheck(emptyState, cream))).toBeNull();
    const state = [cream, gel, wash].reduce(saveProductCheck, emptyState);
    expect(comparedChecks(state)?.map((c) => c.productName)).toEqual(["Gentle Wash", "Light Gel"]);
    expect(comparedChecks(setCompared(state, "c2", "c1"))?.map((c) => c.productName)).toEqual(["Light Gel", "Rich Cream"]);
  });
});
