// Per-user caps on paid AI calls. Signed-in callers are keyed by user id; guests by a hashed IP.
export const AI_LIMITS = {
  rosacea: [{ max: 3, seconds: 86_400 }, { max: 40, seconds: 2_592_000 }],
  botox: [{ max: 3, seconds: 86_400 }, { max: 40, seconds: 2_592_000 }],
  scan: [{ max: 3, seconds: 86_400 }],
  rosie: [{ max: 30, seconds: 86_400 }, { max: 300, seconds: 2_592_000 }],
  // RoseaSkin's face scan (phone app, signed-in only).
  skinscan: [{ max: 3, seconds: 86_400 }, { max: 40, seconds: 2_592_000 }],
  // RoseaSkin's product ingredient check (phone app, signed-in only).
  productcheck: [{ max: 10, seconds: 86_400 }, { max: 100, seconds: 2_592_000 }],
} as const;

// Stricter caps for callers without an account; features not listed here use AI_LIMITS for everyone.
export const GUEST_AI_LIMITS: Partial<Record<keyof typeof AI_LIMITS, readonly { max: number; seconds: number }[]>> = {
  scan: [{ max: 5, seconds: 2_592_000 }],
};

// Owner test accounts skip the caps so product testing is never blocked.
const UNLIMITED_USER_IDS = new Set(["81795335-cfd9-4645-aed1-bf88d5e22742"]);

export type AiFeature = keyof typeof AI_LIMITS;

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function callerKey(request: Request) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const auth = request.headers.get("Authorization");
  if (auth?.startsWith("Bearer ")) {
    const { data } = await supabaseAdmin.auth.getUser(auth.slice(7));
    if (data.user) return { admin: supabaseAdmin, key: `u:${data.user.id}` };
  }
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  return { admin: supabaseAdmin, key: `ip:${(await sha256(`rose-ai:${ip}`)).slice(0, 32)}` };
}

/** Returns a 429 Response when the caller is over a limit, otherwise null. Fails closed. */
export async function enforceAiLimit(request: Request, feature: AiFeature): Promise<Response | null> {
  try {
    const { admin, key } = await callerKey(request);
    if (key.startsWith("u:") && UNLIMITED_USER_IDS.has(key.slice(2))) return null;
    const guest = key.startsWith("ip:");
    const limits = (guest ? GUEST_AI_LIMITS[feature] : undefined) ?? AI_LIMITS[feature];
    for (const w of limits) {
      const { data, error } = await admin.rpc("forum_consume_limit", {
        k: `ai:${feature}:${w.seconds}:${key}`,
        max_requests: w.max,
        seconds: w.seconds,
      });
      if (error) throw error;
      if (data === false) {
        const daily = w.seconds === 86_400;
        const message = daily
          ? "You've reached today's limit. Please try again tomorrow."
          : "You've reached this month's limit. Please try again later.";
        return Response.json({ error: message, message, guest, period: daily ? "day" : "month" }, { status: 429 });
      }
    }
    return null;
  } catch {
    const message = "This feature is temporarily unavailable. Please try again soon.";
    return Response.json({ error: message, message }, { status: 503 });
  }
}
