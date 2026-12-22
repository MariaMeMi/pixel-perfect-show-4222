import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { enforceAiLimit } from "@/lib/ai-limits.server";
import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { BARCODE, ProductCheck, toProductCheck } from "@/lib/api-schemas/product-check";
import { SCAN_SKIN_TYPES } from "@/lib/api-schemas/skin-scan";
import { lookUpBarcode } from "@/lib/product-lookup.server";

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["readable", "product_name", "summary", "ingredients"],
  properties: {
    readable: { type: "boolean", description: "False when no ingredient list could be read." },
    product_name: { type: "string", description: "Product name if visible, otherwise empty." },
    summary: { type: "string", description: "One or two calm sentences summarising the list for this person's skin type." },
    ingredients: {
      type: "array",
      description: "Every ingredient in label order, each exactly once.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "flag", "reason"],
        properties: {
          name: { type: "string", description: "Ingredient name as written (INCI)." },
          flag: { type: "string", enum: ["none", "moderate", "high"] },
          reason: { type: "string", description: "Empty for none. Otherwise one short plain sentence on why it is worth a look." },
        },
      },
    },
  },
} as const;

const SYSTEM = `You are RoseaSkin's ingredient checker, an everyday skincare companion.
You receive a cosmetic or skincare ingredient list (text from a product database, or a photo of the label). List EVERY ingredient once, in label order.
Flag each one:
- "high": ingredients widely reported to irritate or dry out skin, e.g. fragrance/parfum and fragrance allergens (linalool, limonene, citronellol, geraniol…), essential oils, denatured alcohol (alcohol denat., SD alcohol) high in the list, menthol, camphor, sodium lauryl sulfate, methylisothiazolinone and formaldehyde releasers.
- "moderate": fine for many people but worth knowing about, e.g. strong exfoliating acids (glycolic, lactic, salicylic), retinoids, benzoyl peroxide, strong vitamin C (ascorbic acid), some chemical sunscreen filters (oxybenzone, octocrylene), and, when the person's skin type makes it relevant, rich pore-clogging oils and butters for oily skin or drying ingredients for dry skin.
- "none": everything else. Fatty alcohols (cetyl, cetearyl, stearyl) are NOT drying alcohol. Do not flag ingredients just because they sound chemical.
Rules: only use what is actually in the list; never invent ingredients. If no ingredient list is readable, set readable=false and return an empty list.
Never diagnose, never mention any medical or skin condition, never give medical advice, and never say a product is safe or unsafe; say "can irritate" or "may feel drying". Reasons are one short plain sentence. Plain English.`;

export const Route = createFileRoute("/api/public/product-check")({
  server: {
    handlers: apiHandlers(
      // Signed-in only: each check is a paid AI call. Send either a barcode or a photo of the ingredient list; the photo is never stored.
      apiPost({
        name: "checkProduct",
        input: z.object({
          barcode: z.string().regex(BARCODE).optional(),
          image: z.string().max(900_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/).optional(),
          skinType: z.enum(SCAN_SKIN_TYPES).optional(),
        }),
        output: ProductCheck,
        handler: async ({ input, request }) => {
          if (!input.barcode === !input.image) throw apiError(400, "Send a barcode or a photo of the ingredient list.");

          // A barcode nobody knows costs the person nothing: it is looked up before a check is counted.
          let known: Awaited<ReturnType<typeof lookUpBarcode>> = null;
          if (input.barcode) {
            try {
              known = await lookUpBarcode(input.barcode);
            } catch (e) {
              console.error("product-check lookup failed", e);
              throw new Error("Barcode lookup unavailable");
            }
            if (!known) throw apiError(404, "We don't know this product yet. Photograph its ingredient list instead.");
          }

          const limited = await enforceAiLimit(request, "productcheck");
          if (limited) {
            const body = (await limited.json()) as { message?: string };
            if (limited.status === 429) throw apiError(429, body.message ?? "You've reached today's limit.");
            throw new Error("Product check limit unavailable");
          }

          const ask = `Check this ingredient list.${input.skinType ? ` The person's skin type: ${input.skinType}.` : ""}`;
          let out = "";
          try {
            const stream = await streamResponse({
              model: "openai/gpt-6-astra",
              instructions: SYSTEM,
              reasoning: { effort: "low" },
              input: [
                {
                  role: "user",
                  content: known
                    ? [{ type: "input_text", text: `${ask}\n\nProduct: ${known.brand} ${known.name}\nIngredients:\n${known.ingredients}` }]
                    : [
                        { type: "input_text", text: ask },
                        { type: "input_image", image_url: input.image ?? "", detail: "high" },
                      ],
                },
              ],
              text: { format: { type: "json_schema", name: "product_check", strict: true, schema: SCHEMA } },
            });
            for await (const ev of stream) {
              if (ev.type === "response.output_text.delta") out += ev.delta;
            }
          } catch (e) {
            console.error("product-check failed", e instanceof GatewayError ? { code: e.code, status: e.httpStatus, ids: e.ids } : e);
            throw new Error("Product check model call failed");
          }
          let reading: unknown;
          try {
            reading = JSON.parse(out);
          } catch {
            throw new Error("Product check came back unreadable");
          }
          const check = toProductCheck(reading, known ? "barcode" : "label", known ?? undefined);
          if (!check) throw apiError(422, "We couldn't read an ingredient list. Try again closer, in good light.");
          return check;
        },
      }),
    ),
  },
});
