import { z } from "zod/v4";

// What RoseaSkin's face scan looks at, in the order the phone lists it. Cosmetic appearance only.
export const SCAN_AREAS = [
  { key: "hydration", label: "Hydration" },
  { key: "texture", label: "Texture" },
  { key: "tone", label: "Even tone" },
  { key: "clarity", label: "Clarity" },
  { key: "radiance", label: "Radiance" },
] as const;

export const SCAN_SKIN_TYPES = ["oily", "dry", "combination", "normal", "sensitive"] as const;
export const SCAN_GOALS = ["hydration", "glow", "evenTone", "calm", "breakouts", "firmness"] as const;

export const SkinScanArea = z.object({
  key: z.string(),
  label: z.string(),
  score: z.number().int().min(0).max(100),
  note: z.string(),
});

export const SkinScan = z.object({
  /** 0 to 100, the average of the area scores. */
  score: z.number().int().min(0).max(100),
  summary: z.string(),
  areas: z.array(SkinScanArea),
  tips: z.array(z.string()),
});
export type SkinScan = z.infer<typeof SkinScan>;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "");

/**
 * Turns the model's reading into the scan the phone gets, or null when no face could be read.
 * The overall score is worked out here from the area scores, never taken from the model.
 */
export function toSkinScan(raw: unknown): SkinScan | null {
  if (!raw || typeof raw !== "object") return null;
  const reading = raw as { face_visible?: unknown; summary?: unknown; areas?: unknown; tips?: unknown };
  if (reading.face_visible !== true || !Array.isArray(reading.areas)) return null;
  const areas = [];
  for (const { key, label } of SCAN_AREAS) {
    const found = reading.areas.find((a) => a && typeof a === "object" && (a as { key?: unknown }).key === key) as
      | { score?: unknown; note?: unknown }
      | undefined;
    const score = Number(found?.score);
    if (!found || !Number.isFinite(score)) return null;
    areas.push({ key, label, score: Math.min(100, Math.max(0, Math.round(score))), note: text(found.note, 200) });
  }
  const score = Math.round(areas.reduce((sum, a) => sum + a.score, 0) / areas.length);
  const tips = (Array.isArray(reading.tips) ? reading.tips : []).map((t) => text(t, 200)).filter(Boolean).slice(0, 3);
  return { score, summary: text(reading.summary, 400), areas, tips };
}
