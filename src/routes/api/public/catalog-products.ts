import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { LibraryProduct, MAKEUP_CATEGORY, searchWords, uniqueLibraryProducts } from "@/lib/api-schemas/catalog-product";

const PAGE = 40;

// Rose AI's public skincare library, for RoseaSkin's shelf. Read-only and open: the same listings anyone can
// browse on the website, so it needs no account.
export const Route = createFileRoute("/api/public/catalog-products")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "searchLibraryProducts",
        public: true,
        input: z.object({
          q: z.string().max(60).optional(),
          offset: z.number().int().min(0).max(10_000).optional(),
        }),
        output: z.object({ products: z.array(LibraryProduct), nextOffset: z.number().int().nullable() }),
        handler: async ({ input, supabase }) => {
          const offset = input.offset ?? 0;
          let query = supabase
            .from("products")
            .select("id, name, brand, category, verification_status, normalized_key")
            .eq("active", true)
            .in("verification_status", ["verified", "pending"])
            .neq("category", MAKEUP_CATEGORY);
          const words = searchWords(input.q);
          if (words) query = query.or(`name.ilike.%${words}%,brand.ilike.%${words}%`);
          // One row more than a page tells whether another page follows.
          const { data, error } = await query
            .order("brand")
            .order("name")
            .order("id")
            .range(offset, offset + PAGE);
          if (error) throw error;
          const rows = data ?? [];
          return {
            products: uniqueLibraryProducts(rows.slice(0, PAGE)),
            nextOffset: rows.length > PAGE ? offset + PAGE : null,
          };
        },
      }),
    ),
  },
});
