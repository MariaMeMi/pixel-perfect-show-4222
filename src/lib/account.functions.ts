import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { deleteUserAccount } from "@/lib/account.server";

/** Permanently deletes the caller's account and their server-side data. */
export const deleteAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await deleteUserAccount(context.supabase, context.userId);
    return { ok: true };
  });
