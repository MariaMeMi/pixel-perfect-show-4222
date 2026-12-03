import { beforeEach, describe, expect, it, vi } from "vitest";

// In-memory stand-in for the database rate limiter and the sign-in check.
const windows = new Map<string, { start: number; count: number }>();
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    auth: {
      getUser: async (token: string) => ({
        data: { user: token === "member-token" ? { id: "11111111-1111-4111-8111-111111111111" } : null },
      }),
    },
    rpc: async (_fn: string, a: { k: string; max_requests: number; seconds: number }) => {
      const now = Date.now();
      const w = windows.get(a.k);
      if (!w || now - w.start >= a.seconds * 1000) {
        windows.set(a.k, { start: now, count: 1 });
        return { data: true, error: null };
      }
      if (w.count >= a.max_requests) return { data: false, error: null };
      w.count += 1;
      return { data: true, error: null };
    },
  },
}));

vi.mock("@lovable.dev/ai-gateway", () => ({
  GatewayError: class GatewayError extends Error {},
  streamResponse: async () =>
    (async function* () {
      yield {
        type: "response.output_text.delta",
        delta: JSON.stringify({
          readable: true,
          product_name: "Test cream",
          summary: "",
          ingredients: [{ name: "Aqua", flag: "none", reason: "" }, { name: "Parfum", flag: "high", reason: "Fragrance." }],
        }),
      };
    })(),
}));

import { Route } from "@/routes/api/scan-product";

const DAY = 86_400_000;
type Handler = (ctx: { request: Request }) => Promise<Response>;

async function scan(who: "visitor" | "member") {
  const post = (Route.options as unknown as { server: { handlers: { POST: Handler } } }).server.handlers.POST;
  const headers: Record<string, string> = { "Content-Type": "application/json", "cf-connecting-ip": "203.0.113.7" };
  if (who === "member") headers["Authorization"] = "Bearer member-token";
  const res = await post({
    request: new Request("http://localhost/api/scan-product", {
      method: "POST",
      headers,
      body: JSON.stringify({ text: "Aqua, Glycerin, Parfum, Niacinamide" }),
    }),
  });
  return res.status;
}

describe("Product scans are limited to 3 a day with an account and 5 a month without", () => {
  beforeEach(() => {
    windows.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-03T10:00:00Z"));
  });

  it("A visitor without an account can scan five products in one month", async () => {
    const results: number[] = [];
    for (let i = 0; i < 5; i++) results.push(await scan("visitor"));
    expect(results).toEqual([200, 200, 200, 200, 200]);
  });

  it("A visitor without an account is refused a sixth scan later in the same month", async () => {
    for (let i = 0; i < 5; i++) await scan("visitor");
    vi.setSystemTime(Date.now() + DAY);
    expect(await scan("visitor")).toBe(429);
  });

  it("A visitor without an account can scan again after a month", async () => {
    for (let i = 0; i < 5; i++) await scan("visitor");
    vi.setSystemTime(Date.now() + 31 * DAY);
    expect(await scan("visitor")).toBe(200);
  });

  it("A registered member can scan three products in one day", async () => {
    expect([await scan("member"), await scan("member"), await scan("member")]).toEqual([200, 200, 200]);
  });

  it("A registered member is refused a fourth scan on the same day", async () => {
    for (let i = 0; i < 3; i++) await scan("member");
    expect(await scan("member")).toBe(429);
  });

  it("A registered member can scan again the next day", async () => {
    for (let i = 0; i < 4; i++) await scan("member");
    vi.setSystemTime(Date.now() + DAY);
    expect(await scan("member")).toBe(200);
  });
});
