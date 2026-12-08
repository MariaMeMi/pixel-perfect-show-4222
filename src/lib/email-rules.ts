/** Shown when someone enters a reserved example/test address. */
export const RESERVED_EMAIL_MESSAGE = "Please use a real email address. Example addresses can't be used.";

const RESERVED = /(^|\.)(example\.(com|org|net|edu)|example|test|invalid|localhost)$/;

/** True for addresses on domains reserved for documentation and testing (example.com, *.test, ...). */
export function isReservedEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@").pop() ?? "";
  return RESERVED.test(domain);
}
