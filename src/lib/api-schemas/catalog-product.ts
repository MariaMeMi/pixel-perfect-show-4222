import { z } from "zod/v4";

// The product kinds RoseaSkin's shelf knows, in the order skincare is layered.
export const ShelfType = z.enum(["cleanser", "toner", "serum", "treatment", "moisturiser", "spf", "oil"]);
export type ShelfType = z.infer<typeof ShelfType>;

// What the phone gets per library product: only what a shelf needs, none of Rose AI's rosacea guidance.
export const LibraryProduct = z.object({
  id: z.uuid(),
  name: z.string(),
  brand: z.string(),
  type: ShelfType,
  // False while Rose AI has not yet checked the listing's details.
  checked: z.boolean(),
});
export type LibraryProduct = z.infer<typeof LibraryProduct>;

// Makeup ("complexion") is not skincare, so it has no shelf type and is left out of the library.
export const MAKEUP_CATEGORY = "complexion";

const SHELF_TYPE_BY_CATEGORY: Record<string, ShelfType> = {
  cleanser: "cleanser",
  micellar: "cleanser",
  toner: "toner",
  serum: "serum",
  calming: "serum",
  antioxidant: "serum",
  anti_aging: "serum",
  moisturizer: "moisturiser",
  redness_moisturizer: "moisturiser",
  rescue: "moisturiser",
  sunscreen: "spf",
};

export function shelfTypeFor(category: string): ShelfType {
  return SHELF_TYPE_BY_CATEGORY[category] ?? "treatment";
}

export function toLibraryProduct(row: {
  id: string;
  name: string;
  brand: string;
  category: string;
  verification_status: string;
}): LibraryProduct {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    type: shelfTypeFor(row.category),
    checked: row.verification_status === "verified",
  };
}

// Rose AI lists one product under several of its categories; the shelf needs it once per kind.
export function uniqueLibraryProducts(
  rows: { id: string; name: string; brand: string; category: string; verification_status: string; normalized_key: string | null }[],
): LibraryProduct[] {
  const seen = new Set<string>();
  const products: LibraryProduct[] = [];
  for (const row of rows) {
    const product = toLibraryProduct(row);
    const key = `${row.normalized_key ?? row.id}|${product.type}`;
    if (seen.has(key)) continue;
    seen.add(key);
    products.push(product);
  }
  return products;
}

// Letters, digits, spaces and hyphens only, so search text can never alter the database filter.
export function searchWords(q: string | undefined): string {
  return (q ?? "").replace(/[^\p{L}\p{N} -]/gu, " ").replace(/\s+/g, " ").trim();
}
