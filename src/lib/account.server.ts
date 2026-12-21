import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

/** Thrown when an account can't be deleted this way; the message is safe to show. */
export class AccountDeletionRefused extends Error {}

/**
 * Permanently deletes one person's account and their server-side data. `supabase` acts as that person.
 * Rose AI's profile page and the RoseaSkin phone app both delete through here, because they share accounts.
 */
export async function deleteUserAccount(supabase: SupabaseClient<Database>, userId: string): Promise<void> {
  const { data: clinician, error: profileError } = await supabase
    .from("clinician_profiles")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (profileError) throw new Error("Could not verify account deletion eligibility");
  if (clinician) {
    throw new AccountDeletionRefused(
      "Use Clinician Settings to request account and data deletion; records require retention review.",
    );
  }
  // Remove user-owned rows first (RLS scopes this to the caller).
  await supabase.from("rosie_conversations").delete().eq("user_id", userId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { SKIN_PHOTO_BUCKET } = await import("@/lib/skin-photos.server");
  const { data: photos } = await supabaseAdmin.from("skin_photos").select("id,path").eq("user_id", userId);
  if (photos?.length) {
    await supabaseAdmin.storage.from(SKIN_PHOTO_BUCKET).remove(photos.map((p) => p.path));
    await supabaseAdmin
      .from("skin_photos")
      .delete()
      .in(
        "id",
        photos.map((p) => p.id),
      );
  }
  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (error) throw new Error("Could not delete account");
}
