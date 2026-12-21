import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { enforceAiLimit } from "@/lib/ai-limits.server";
import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { SCAN_AREAS, SCAN_GOALS, SCAN_SKIN_TYPES, SkinScan, toSkinScan } from "@/lib/api-schemas/skin-scan";

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["face_visible", "summary", "areas", "tips"],
  properties: {
    face_visible: { type: "boolean", description: "False when the photo does not clearly show one person's face." },
    summary: { type: "string", description: "Two short, kind sentences on how the skin looks today." },
    areas: {
      type: "array",
      description: "Each of the five areas exactly once.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["key", "score", "note"],
        properties: {
          key: { type: "string", enum: SCAN_AREAS.map((a) => a.key) },
          score: { type: "integer", description: "0 to 100; higher looks better." },
          note: { type: "string", description: "One short plain sentence on what is visible." },
        },
      },
    },
    tips: { type: "array", description: "Up to three everyday skincare habits to try.", items: { type: "string" } },
  },
} as const;

const SYSTEM = `You are RoseaSkin's skin scan, an everyday skincare companion. You receive one selfie.
Describe only the cosmetic appearance of the facial skin in this photo, for five areas:
- hydration: does the skin look plump and comfortable, or dry, tight or flaky
- texture: how smooth the surface looks
- tone: how even the colour looks
- clarity: how clear the skin looks of visible blemishes and congestion
- radiance: how fresh and bright the skin looks
Score each area from 0 to 100 from what is visible. Typical healthy skin scores 60 to 85; use the full range honestly and do not flatter. Allow for lighting, makeup and photo quality, and say so in a note when they limit what you can see.
Rules:
- You are not a doctor. Never name, suggest or rule out any medical or skin condition or disease, and never mention medicines or treatments. Describe what is visible in everyday words only.
- Never comment on age, attractiveness, weight, ethnicity, gender or identity, and never try to identify the person.
- Tips are gentle everyday habits (cleansing, moisturising, sunscreen, sleep, water), never product brands, and fit the person's skin type and goals when given.
- Be warm, short and specific. Plain English, no jargon.
- If the photo does not clearly show one person's face, set face_visible to false, leave summary empty and return empty lists.`;

export const Route = createFileRoute("/api/public/skin-scan")({
  server: {
    handlers: apiHandlers(
      // Signed-in only: each scan is a paid AI call. The selfie is read once and never stored.
      apiPost({
        name: "scanSkin",
        input: z.object({
          // The person's own yes to sending this selfie to the outside AI service; the phone asks before the camera opens.
          consent: z.literal(true),
          image: z.string().max(900_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/),
          skinType: z.enum(SCAN_SKIN_TYPES).optional(),
          goals: z.array(z.enum(SCAN_GOALS)).max(6).optional(),
        }),
        output: SkinScan,
        handler: async ({ input, request }) => {
          const limited = await enforceAiLimit(request, "skinscan");
          if (limited) {
            const body = (await limited.json()) as { message?: string };
            if (limited.status === 429) throw apiError(429, body.message ?? "You've reached today's limit.");
            throw new Error("Skin scan limit check unavailable");
          }

          const about = [
            input.skinType ? `Skin type: ${input.skinType}.` : "",
            input.goals?.length ? `Goals: ${input.goals.join(", ")}.` : "",
          ]
            .filter(Boolean)
            .join(" ");
          let out = "";
          try {
            const stream = await streamResponse({
              model: "openai/gpt-6-astra",
              instructions: SYSTEM,
              reasoning: { effort: "low" },
              input: [
                {
                  role: "user",
                  content: [
                    { type: "input_text", text: `Scan this selfie. ${about}`.trim() },
                    { type: "input_image", image_url: input.image, detail: "high" },
                  ],
                },
              ],
              text: { format: { type: "json_schema", name: "skin_scan", strict: true, schema: SCHEMA } },
            });
            for await (const ev of stream) {
              if (ev.type === "response.output_text.delta") out += ev.delta;
            }
          } catch (e) {
            console.error("skin-scan failed", e instanceof GatewayError ? { code: e.code, status: e.httpStatus, ids: e.ids } : e);
            throw new Error("Skin scan model call failed");
          }
          let reading: unknown;
          try {
            reading = JSON.parse(out);
          } catch {
            throw new Error("Skin scan came back unreadable");
          }
          const scan = toSkinScan(reading);
          if (!scan) throw apiError(422, "We couldn't see a face clearly. Try again in good light, facing the camera.");
          return scan;
        },
      }),
    ),
  },
});
