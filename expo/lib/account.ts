import { supabase } from "@/integrations/supabase/client";

import { ApiError, BackendUnavailableError } from "./lovable-api";

/** Creates an account. False means a confirmation email was sent and the person is not signed in yet. */
export async function createAccount(email: string, password: string): Promise<boolean> {
  // Marked so RoseaSkin sign-ups can be told apart from Rose AI's.
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { app: "roseaskin" } } });
  if (error) throw error;
  return data.session != null;
}

/** The server's own words for a refused request, or a plain fallback. */
export function requestMessage(error: unknown, fallback: string): string {
  if (error instanceof BackendUnavailableError) return "This isn't available in this preview.";
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    const said = error.body && typeof error.body === "object" ? (error.body as { error?: unknown }).error : undefined;
    if (error.status === 401) return "Your sign-in has expired. Sign in again.";
    if ((error.status === 409 || error.status === 422 || error.status === 429) && typeof said === "string") return said;
  }
  return fallback;
}
