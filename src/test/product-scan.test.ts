import { describe, expect, it } from "vitest";
import { toProductScan } from "@/lib/scan/types";

describe("product scan result", () => {
  it("counts flagged ingredients from the list and ignores duplicates", () => {
    const scan = toProductScan({
      readable: true,
      product_name: "Test Cream",
      summary: "ok",
      ingredients: [
        { name: "Aqua", flag: "none", reason: "" },
        { name: "Parfum", flag: "high", reason: "Fragrance" },
        { name: "parfum", flag: "high", reason: "Fragrance" },
        { name: "Alcohol Denat.", flag: "moderate", reason: "Drying" },
        { name: "Glycerin", flag: "weird", reason: "x" },
      ],
    });
    expect(scan.total).toBe(4);
    expect(scan.flaggedCount).toBe(2);
    expect(scan.ingredients[3]).toEqual({ name: "Glycerin", flag: "none", reason: "" });
  });

  it("is unreadable when no ingredients were found", () => {
    expect(toProductScan({ readable: true, ingredients: [] }).readable).toBe(false);
    expect(toProductScan(null).readable).toBe(false);
  });
});
