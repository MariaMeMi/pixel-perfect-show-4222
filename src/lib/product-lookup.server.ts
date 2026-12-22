// Looks a cosmetic up by barcode in Open Beauty Facts, a public product database. Only the barcode is sent.
export interface KnownProduct {
  name: string;
  brand: string;
  ingredients: string;
}

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "");

/** The product behind a barcode, or null when the database has no ingredient list for it. Throws when it can't be reached. */
export async function lookUpBarcode(barcode: string): Promise<KnownProduct | null> {
  const response = await fetch(
    `https://world.openbeautyfacts.org/api/v2/product/${barcode}.json?fields=product_name,brands,ingredients_text_en,ingredients_text`,
    { headers: { "User-Agent": "RoseaSkin/1.0 (https://xrosacea.com)", Accept: "application/json" }, signal: AbortSignal.timeout(8000) },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Barcode lookup answered ${response.status}`);
  const body = (await response.json()) as { status?: unknown; product?: Record<string, unknown> };
  if (body.status !== 1 || !body.product) return null;
  const ingredients = clean(body.product["ingredients_text_en"], 4000) || clean(body.product["ingredients_text"], 4000);
  if (ingredients.length < 10) return null;
  return {
    name: clean(body.product["product_name"], 120),
    brand: clean(body.product["brands"], 80).split(",")[0]?.trim() ?? "",
    ingredients,
  };
}
