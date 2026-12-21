import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { AccountDeletionRefused, deleteUserAccount } from "@/lib/account.server";
import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      // RoseaSkin's in-app account deletion. Deletes only the signed-in caller.
      apiDelete({
        name: "deleteAccount",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          try {
            await deleteUserAccount(supabase, userId);
          } catch (e) {
            if (e instanceof AccountDeletionRefused) throw apiError(409, e.message);
            throw e;
          }
          return { ok: true };
        },
      }),
    ),
  },
});
