import { z } from "zod/v4";

// RoseaSkin's product check: an ingredient list read from a barcode lookup or a photo of the label.
export const INGREDIENT_FLAGS = ["none", "moderate", "high"] as const;

export const CheckedIngredient = z.object({
  name: z.string(),
  flag: z.enum(INGREDIENT_FLAGS),
  /** Empty for "none"; otherwise one short sentence on why it is worth a look. */
  reason: z.string(),
});

export const ProductCheck = z.object({
  productName: z.string(),
  brand: z.string(),
  summary: z.string(),
  /** Counted here from the ingredient list, never taken from the model. */
  total: z.number().int().min(1),
  flaggedCount: z.number().int().min(0),
  ingredients: z.array(CheckedIngredient),
  source: z.enum(["barcode", "label"]),
});
export type ProductCheck = z.infer<typeof ProductCheck>;

/** The numbers printed under a retail barcode: EAN-8, UPC-A, EAN-13 or GTIN-14. */
export const BARCODE = /^\d{8,14}$/;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "");

/**
 * Turns the model's reading into the check the phone gets, or null when no ingredient list could be read.
 * A known product's name and brand come from the barcode lookup, not the model.
 */
export function toProductCheck(
  raw: unknown,
  source: ProductCheck["source"],
  known?: { name: string; brand: string },
): ProductCheck | null {
  if (!raw || typeof raw !== "object") return null;
  const reading = raw as { readable?: unknown; product_name?: unknown; summary?: unknown; ingredients?: unknown };
  if (reading.readable !== true || !Array.isArray(reading.ingredients)) return null;
  const seen = new Set<string>();
  const ingredients: ProductCheck["ingredients"] = [];
  for (const item of reading.ingredients) {
    const i = (item && typeof item === "object" ? item : {}) as { name?: unknown; flag?: unknown; reason?: unknown };
    const name = text(i.name, 120);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    const flag = i.flag === "high" || i.flag === "moderate" ? i.flag : "none";
    ingredients.push({ name, flag, reason: flag === "none" ? "" : text(i.reason, 300) });
    if (ingredients.length >= 120) break;
  }
  if (ingredients.length === 0) return null;
  return {
    productName: text(known?.name, 120) || text(reading.product_name, 120),
    brand: text(known?.brand, 80),
    summary: text(reading.summary, 500),
    total: ingredients.length,
    flaggedCount: ingredients.filter((i) => i.flag !== "none").length,
    ingredients,
    source,
  };
}
