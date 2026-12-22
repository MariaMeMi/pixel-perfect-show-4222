import { createFileRoute } from "@tanstack/react-router";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { MAKEUP_CATEGORY } from "@/lib/api-schemas/catalog-product";
import { RoutineAnswers, RoutineSuggestion, suggestRoutine } from "@/lib/api-schemas/routine-suggestion";

// RoseaSkin's "Build my routine". Open like the library it reads from: no account, no AI call, public listings only.
export const Route = createFileRoute("/api/public/routine-suggestion")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "suggestRoutine",
        public: true,
        input: RoutineAnswers,
        output: RoutineSuggestion,
        handler: async ({ input, supabase }) => {
          // Only checked listings may be recommended; the library is a few hundred rows at most.
          const { data, error } = await supabase
            .from("products")
            .select("id, name, brand, category, verification_status, concerns, price_tier, rank")
            .eq("active", true)
            .in("verification_status", ["verified"])
            .neq("category", MAKEUP_CATEGORY)
            .order("id")
            .range(0, 499);
          if (error) throw error;
          return suggestRoutine(data ?? [], input);
        },
      }),
    ),
  },
});
