import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { enforceAiLimit } from "@/lib/ai-limits.server";
import { toProductScan } from "@/lib/scan/types";

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["readable", "product_name", "summary", "ingredients"],
  properties: {
    readable: { type: "boolean", description: "False when no ingredient list could be read." },
    product_name: { type: "string", description: "Product name if visible, otherwise empty." },
    summary: { type: "string", description: "One or two calm sentences summarising the list for sensitive, rosacea-prone skin." },
    ingredients: {
      type: "array",
      description: "Every ingredient in label order, each exactly once.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "flag", "reason"],
        properties: {
          name: { type: "string", description: "Ingredient name as written on the label (INCI)." },
          flag: { type: "string", enum: ["none", "moderate", "high"] },
          reason: { type: "string", description: "Empty for none. Otherwise one short plain sentence on why it may bother sensitive skin." },
        },
      },
    },
  },
} as const;

const SYSTEM = `You are Rose AI's ingredient checker for people with sensitive skin and rosacea.
You receive a cosmetic or skincare ingredient list (a photo of the label or pasted text). List EVERY ingredient once, in label order.
Flag each one:
- "high": widely reported triggers for sensitive or rosacea-prone skin, e.g. fragrance/parfum and fragrance allergens (linalool, limonene, citronellol, geraniol…), essential oils, denatured alcohol (alcohol denat., SD alcohol, ethanol high in the list), menthol, camphor, peppermint, eucalyptus, witch hazel, sodium lauryl sulfate, physical scrub particles, high-strength exfoliating acids.
- "moderate": may bother some sensitive skin depending on amount or person, e.g. retinoids, benzoyl peroxide, glycolic/lactic/salicylic acid, strong vitamin C (ascorbic acid), chemical sunscreen filters (oxybenzone, avobenzone, octocrylene), propylene glycol, cocamidopropyl betaine, methylisothiazolinone and formaldehyde releasers, niacinamide only when clearly very high.
- "none": everything else. Fatty alcohols (cetyl, cetearyl, stearyl) are NOT drying alcohol. Do not flag ingredients just because they sound chemical.
Rules: only use what is actually on the label; never invent ingredients. If no ingredient list is readable, set readable=false and return an empty list.
Never diagnose, never give medical advice, never say a product is safe or unsafe for the person; say "may irritate" / "is a common trigger". Reasons are one short plain sentence.`;

const LANG = { en: "English", de: "German", ru: "Russian" } as const;

export const Route = createFileRoute("/api/scan-product")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let image = "";
        let text = "";
        let lang: keyof typeof LANG = "en";
        try {
          const body = (await request.json()) as { image?: unknown; text?: unknown; lang?: unknown };
          if (typeof body.image === "string") image = body.image;
          if (typeof body.text === "string") text = body.text.trim().slice(0, 4000);
          if (body.lang === "de" || body.lang === "ru") lang = body.lang;
        } catch {
          return Response.json({ error: "Invalid request." }, { status: 400 });
        }
        const hasImage = /^data:image\/(jpeg|png|webp);base64,/.test(image) && image.length < 6_000_000;
        if (!hasImage && text.length < 10) {
          return Response.json({ error: "Add a photo of the ingredient list or paste the ingredients." }, { status: 400 });
        }
        const limited = await enforceAiLimit(request, "scan");
        if (limited) return limited;

        const ask = `Check this ingredient list. Write product_name as on the label, and summary and reasons in ${LANG[lang]}. Keep ingredient names as written on the label.`;
        let out = "";
        try {
          const stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions: SYSTEM,
            reasoning: { effort: "low" },
            input: [
              {
                role: "user",
                content: hasImage
                  ? [
                      { type: "input_text", text: ask },
                      { type: "input_image", image_url: image, detail: "high" },
                    ]
                  : [{ type: "input_text", text: `${ask}\n\nIngredients:\n${text}` }],
              },
            ],
            text: { format: { type: "json_schema", name: "ingredient_scan", strict: true, schema: SCHEMA } },
          });
          for await (const ev of stream) {
            if (ev.type === "response.output_text.delta") out += ev.delta;
          }
        } catch (e) {
          const status = e instanceof GatewayError ? e.httpStatus : undefined;
          console.error("scan-product failed", e instanceof GatewayError ? { code: e.code, status, ids: e.ids } : e);
          return Response.json(
            { error: "The ingredient check is unavailable right now. Please try again soon." },
            { status: status === 402 ? 402 : 502 },
          );
        }
        try {
          return Response.json(toProductScan(JSON.parse(out)));
        } catch {
          return Response.json({ error: "The ingredient check came back unreadable." }, { status: 502 });
        }
      },
    },
  },
});
