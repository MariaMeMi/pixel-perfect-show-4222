// Shared shape of a product ingredient scan (safe for browser and server).
export type IngredientFlag = "none" | "moderate" | "high";

export type ScannedIngredient = { name: string; flag: IngredientFlag; reason: string };

export type ProductScan = {
  readable: boolean;
  productName: string;
  summary: string;
  total: number;
  flaggedCount: number;
  ingredients: ScannedIngredient[];
};

type RawScan = {
  readable?: unknown;
  product_name?: unknown;
  summary?: unknown;
  ingredients?: unknown;
};

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Counts are always derived from the ingredient list itself, never taken from the model. */
export function toProductScan(raw: unknown): ProductScan {
  const r = (raw && typeof raw === "object" ? raw : {}) as RawScan;
  const seen = new Set<string>();
  const ingredients: ScannedIngredient[] = [];
  for (const item of Array.isArray(r.ingredients) ? r.ingredients : []) {
    const i = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const name = text(i["name"], 120);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    const flag: IngredientFlag = i["flag"] === "high" || i["flag"] === "moderate" ? i["flag"] : "none";
    ingredients.push({ name, flag, reason: flag === "none" ? "" : text(i["reason"], 300) });
    if (ingredients.length >= 120) break;
  }
  const flaggedCount = ingredients.filter((i) => i.flag !== "none").length;
  return {
    readable: r.readable === true && ingredients.length > 0,
    productName: text(r.product_name, 120),
    summary: text(r.summary, 500),
    total: ingredients.length,
    flaggedCount,
    ingredients,
  };
}
