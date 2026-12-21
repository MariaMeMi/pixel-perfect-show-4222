// Sign-in rules with no React Native imports, so they are tested from the root suite.

export const RESERVED_EMAIL_MESSAGE = "Please use a real email address. Example addresses can't be used.";

// The same domains Rose AI refuses in src/lib/email-rules.ts; a test keeps the two in step.
const RESERVED = /(^|\.)(example\.(com|org|net|edu)|example|test|invalid|localhost)$/;

export function isReservedEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@").pop() ?? "";
  return RESERVED.test(domain);
}

/** What is wrong with what was typed, in words to show beside the form; empty when it can be sent. */
export function credentialProblem(email: string, password: string, creating: boolean): string {
  const address = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return "Enter your email address.";
  if (creating && isReservedEmail(address)) return RESERVED_EMAIL_MESSAGE;
  if (!password) return "Enter your password.";
  if (creating && password.length < 8) return "Use a password of at least 8 characters.";
  return "";
}

/** Plain words for a sign-in failure. */
export function authMessage(error: unknown): string {
  const code = error && typeof error === "object" ? String((error as { code?: unknown }).code ?? "") : "";
  if (code === "invalid_credentials") return "That email and password don't match.";
  if (code === "email_not_confirmed") return "Confirm your email first: open the link we sent you, then sign in.";
  if (code === "user_already_exists" || code === "email_exists") return "There's already an account with this email. Sign in instead.";
  if (code === "weak_password") return "Choose a stronger password that isn't used elsewhere.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") return "Too many tries just now. Wait a minute and try again.";
  return "That didn't work. Check your connection and try again.";
}
