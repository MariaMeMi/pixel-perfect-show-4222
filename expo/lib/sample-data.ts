// Sample-data mode for store screenshots: made-up records shown in place of what is saved on the phone.
// Turned on by a link with lovable-sample-data=1 and off with =0; held in memory only, so a restart
// turns it off, and nothing here is ever written to the phone or sent anywhere.

import { addDays, dayKey, type SkinState } from "./skin";

export const SAMPLE_PARAM = "lovable-sample-data";

/** The made-up email shown where a signed-in account would be. */
export const SAMPLE_EMAIL = "mia@example.com";

let on = false;

export const sampleDataOn = () => on;

/** Reads the link's value: "1" turns the mode on, "0" turns it off, anything else leaves it. Returns whether it is on. */
export function readSampleParam(value: unknown): boolean {
  const v = Array.isArray(value) ? value[0] : value;
  if (v === "1") on = true;
  else if (v === "0") on = false;
  return on;
}

/** An invented person's app: a routine in use, a week of check-ins, two face scans and two product checks. */
export function buildSampleState(now: Date): SkinState {
  const day = (back: number) => dayKey(addDays(now, -back));
  const at = (back: number, hour: number) => {
    const d = addDays(now, -back);
    d.setHours(hour, 12, 0, 0);
    return d.toISOString();
  };
  const am = ["s-cleanser", "s-serum", "s-moist", "s-spf"];
  const pm = ["s-cleanser", "s-retinal", "s-moist", "s-oil"];
  const done: SkinState["done"] = { [day(0)]: { am: am.slice(0, 3), pm: [] } };
  for (let back = 1; back <= 6; back++) done[day(back)] = { am, pm: back === 4 ? pm.slice(0, 2) : pm };

  return {
    sample: false,
    onboarded: true,
    profile: { skinType: "combination", goals: ["hydration", "glow"], budget: "under50" },
    scanConsent: at(9, 8),
    products: [
      { id: "s-cleanser", name: "Gentle Milk Cleanser", brand: "Linden & Oat", type: "cleanser", am: true, pm: true },
      { id: "s-serum", name: "Vitamin C Glow Serum", brand: "Sol Botanics", type: "serum", am: true, pm: false },
      { id: "s-moist", name: "Barrier Cloud Cream", brand: "Linden & Oat", type: "moisturiser", am: true, pm: true },
      { id: "s-spf", name: "Daily Shield SPF 50", brand: "Fernlight", type: "spf", am: true, pm: false },
      { id: "s-retinal", name: "Night Renewal Retinal", brand: "Fernlight", type: "treatment", am: false, pm: true },
      { id: "s-oil", name: "Rosehip Night Oil", brand: "Sol Botanics", type: "oil", am: false, pm: true },
    ],
    done,
    checkins: [
      { day: day(0), feel: 5, concerns: ["calm"], note: "Soft and even this morning. The new cream is a keeper." },
      { day: day(1), feel: 4, concerns: ["calm"], note: "Glowy after the serum." },
      { day: day(2), feel: 4, concerns: ["dry"], note: "A little dry around the nose." },
      { day: day(3), feel: 3, concerns: ["tight", "dull"], note: "Late night, skin felt tired." },
      { day: day(5), feel: 3, concerns: ["oily"], note: "Shiny by lunch." },
      { day: day(6), feel: 2, concerns: ["breakout", "redness"], note: "One spot on the chin." },
    ],
    scans: [
      {
        id: "s-scan-2",
        at: at(0, 8),
        score: 84,
        summary: "Your skin looks well hydrated and even, with a healthy glow across the cheeks.",
        areas: [
          { key: "hydration", label: "Hydration", score: 88, note: "Skin looks plump and comfortable." },
          { key: "tone", label: "Even tone", score: 82, note: "Mostly even, a little warmth on the cheeks." },
          { key: "texture", label: "Texture", score: 85, note: "Smooth across the forehead and cheeks." },
          { key: "clarity", label: "Clarity", score: 80, note: "Clear, with one small spot on the chin." },
        ],
        tips: [
          "Keep the SPF as the last morning step, even on cloudy days.",
          "Stay with the night treatment three evenings a week.",
          "Pat moisturiser onto damp skin to hold on to hydration.",
        ],
      },
      {
        id: "s-scan-1",
        at: at(9, 8),
        score: 76,
        summary: "Comfortable overall, with a little dryness around the nose and some dullness.",
        areas: [
          { key: "hydration", label: "Hydration", score: 72, note: "A little dry around the nose." },
          { key: "tone", label: "Even tone", score: 78, note: "Mostly even." },
          { key: "texture", label: "Texture", score: 79, note: "Slightly rough on the forehead." },
          { key: "clarity", label: "Clarity", score: 75, note: "Two small spots on the chin." },
        ],
        tips: ["Add a hydrating layer under your moisturiser.", "Wear SPF every morning."],
      },
    ],
    productChecks: [
      {
        id: "s-check-2",
        at: at(1, 18),
        productName: "Barrier Cloud Cream",
        brand: "Linden & Oat",
        source: "barcode",
        barcode: "5550001234567",
        summary: "A simple, fragrance-free moisturiser built around glycerin, ceramides and squalane.",
        ingredients: [
          { name: "Aqua", flag: "none", reason: "" },
          { name: "Glycerin", flag: "none", reason: "Draws water into the skin." },
          { name: "Squalane", flag: "none", reason: "A light, skin-like oil." },
          { name: "Ceramide NP", flag: "none", reason: "Supports the skin barrier." },
          { name: "Niacinamide", flag: "none", reason: "Helps with tone and oil." },
          { name: "Cetearyl Alcohol", flag: "none", reason: "A fatty alcohol that softens." },
          { name: "Phenoxyethanol", flag: "moderate", reason: "A preservative that bothers a few people." },
        ],
      },
      {
        id: "s-check-1",
        at: at(3, 19),
        productName: "Citrus Bright Toner",
        brand: "Harbour Lab",
        source: "label",
        summary: "A brightening toner with drying alcohol and added fragrance, which can unsettle easily upset skin.",
        ingredients: [
          { name: "Aqua", flag: "none", reason: "" },
          { name: "Alcohol Denat.", flag: "high", reason: "Can dry and sting." },
          { name: "Glycerin", flag: "none", reason: "Draws water into the skin." },
          { name: "Niacinamide", flag: "none", reason: "Helps with tone and oil." },
          { name: "Citrus Limon Peel Oil", flag: "high", reason: "A fragrant oil that can irritate." },
          { name: "Parfum", flag: "high", reason: "Added fragrance." },
          { name: "Limonene", flag: "moderate", reason: "A fragrance part some people react to." },
        ],
      },
    ],
    compared: { a: "s-check-2", b: "s-check-1" },
    saved: [
      { id: "s-lib-1", name: "Overnight Water Mask", brand: "Fernlight", type: "moisturiser" },
      { id: "s-lib-2", name: "Soft Peel Toner", brand: "Harbour Lab", type: "toner" },
      { id: "s-lib-3", name: "Mineral Veil SPF 30", brand: "Sol Botanics", type: "spf" },
    ],
    reviews: [
      { productId: "s-moist", stars: 5, note: "Sinks in fast and my cheeks stay soft all day.", at: at(2, 20) },
      { productId: "s-serum", stars: 4, note: "Brighter after two weeks. Slightly sticky.", at: at(4, 20) },
      { productId: "s-spf", stars: 4, note: "No white cast.", at: at(6, 20) },
    ],
  };
}
