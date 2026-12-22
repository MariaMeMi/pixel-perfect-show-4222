import { z } from "zod/v4";

import { LibraryProduct, toLibraryProduct } from "./catalog-product";
import { SCAN_GOALS, SCAN_SKIN_TYPES } from "./skin-scan";

// RoseaSkin's "Build my routine": a morning and evening routine picked from the checked library products
// for the person's quiz answers. Only shelf details reach the phone, none of Rose AI's rosacea guidance.
export const ROUTINE_BUDGETS = ["under25", "under50", "under100", "any"] as const;

export const RoutineAnswers = z.object({
  skinType: z.enum(SCAN_SKIN_TYPES),
  goals: z.array(z.enum(SCAN_GOALS)).max(6),
  budget: z.enum(ROUTINE_BUDGETS),
});
export type RoutineAnswers = z.infer<typeof RoutineAnswers>;

export const RoutineSuggestion = z.object({ morning: z.array(LibraryProduct), evening: z.array(LibraryProduct) });
export type RoutineSuggestion = z.infer<typeof RoutineSuggestion>;

export interface RoutineRow {
  id: string;
  name: string;
  brand: string;
  category: string;
  verification_status: string;
  concerns?: string[] | null;
  price_tier?: number | null;
  rank?: number | null;
}

// The highest price tier (1 cheapest to 3) that fits each monthly budget.
const TOP_TIER: Record<RoutineAnswers["budget"], number> = { under25: 1, under50: 2, under100: 3, any: 3 };

function wanted(a: RoutineAnswers): Set<string> {
  const tags = new Set<string>();
  if (a.skinType === "dry") ["dryness", "rich", "barrier"].forEach((t) => tags.add(t));
  if (a.skinType === "oily" || a.skinType === "combination") tags.add("light");
  if (a.skinType === "sensitive") ["sensitive", "barrier"].forEach((t) => tags.add(t));
  if (a.goals.includes("hydration")) ["dryness", "barrier"].forEach((t) => tags.add(t));
  if (a.goals.includes("calm")) tags.add("sensitive");
  if (a.goals.includes("breakouts")) tags.add("light");
  if (a.goals.includes("firmness")) tags.add("lines");
  return tags;
}

function score(row: RoutineRow, a: RoutineAnswers, tags: Set<string>): number {
  const concerns = row.concerns ?? [];
  let points = concerns.filter((c) => tags.has(c)).length * 2;
  // Staying inside the budget outweighs any match.
  if ((row.price_tier ?? 2) <= TOP_TIER[a.budget]) points += 10;
  if (a.skinType === "oily" && concerns.includes("rich")) points -= 2;
  if (a.skinType === "dry" && concerns.includes("light")) points -= 1;
  return points;
}

/** Picks one checked product per step. A step with no checked product in the library is left out. */
export function suggestRoutine(rows: readonly RoutineRow[], answers: RoutineAnswers): RoutineSuggestion {
  const tags = wanted(answers);
  const checked = rows.filter((r) => r.verification_status === "verified");
  const pick = (...categories: string[]) => {
    for (const category of categories) {
      const best = checked
        .filter((r) => r.category === category)
        .sort((x, y) => score(y, answers, tags) - score(x, answers, tags) || (x.rank ?? 99) - (y.rank ?? 99) || x.name.localeCompare(y.name))[0];
      if (best) return toLibraryProduct(best);
    }
    return null;
  };
  const g = answers.goals;
  const soothing = g.includes("calm") || answers.skinType === "sensitive";
  const cleanser = pick("cleanser", "micellar");
  const moisturiser = pick("moisturizer", "rescue", "redness_moisturizer");
  const morningSerum = g.includes("glow") || g.includes("evenTone") ? pick("antioxidant") : soothing ? pick("calming") : null;
  const eveningSerum = g.includes("firmness") ? pick("anti_aging") : soothing ? pick("calming") : null;
  const spf = pick("sunscreen");
  const steps = (...items: (LibraryProduct | null)[]) => items.filter((i): i is LibraryProduct => i !== null);
  return { morning: steps(cleanser, morningSerum, moisturiser, spf), evening: steps(cleanser, eveningSerum, moisturiser) };
}
