// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ insert: vi.fn(), signUp: vi.fn() }));

// Server functions run in-process: the input check runs first, then the handler.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let check: (d: unknown) => unknown = (d) => d;
    return {
      middleware() { return this; },
      inputValidator(fn: (d: unknown) => unknown) { check = fn; return this; },
      handler: (h: (a: { data: unknown }) => unknown) => async (input: { data: unknown }) => h({ data: check(input.data) }),
    };
  },
  useServerFn: (fn: unknown) => fn,
}));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ insert: mocks.insert }) },
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: null } }), signUp: mocks.signUp } },
}));
vi.mock("@/integrations/lovable/index", () => ({ lovable: { auth: {} } }));
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "en" }) }));
vi.mock("@/lib/experiment", () => ({
  hasProvidedEmail: () => true, markEmailProvided: () => {}, referredBy: () => undefined, track: () => {},
}));

import { EmailGate } from "@/components/EmailGate";
import { SaveDay1 } from "@/components/onboarding/SaveDay1";
import { isReservedEmail } from "@/lib/email-rules";
import { submitEmail } from "@/lib/experiment.functions";
import { credentialProblem, isReservedEmail as phoneRefuses } from "../../expo/lib/account-rules";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.insert.mockResolvedValue({ error: null });
  mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
});
afterEach(cleanup);

async function signUpWith(email: string) {
  render(<SaveDay1 onDone={() => {}} beforeRedirect={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: /Continue with email/ }));
  fireEvent.change(screen.getByPlaceholderText("you@example.com"), { target: { value: email } });
  fireEvent.change(document.querySelector('input[type="password"]')!, { target: { value: "a-long-password" } });
  fireEvent.submit(document.querySelector("form")!);
}

async function emailStepWith(email: string, onDone = vi.fn()) {
  render(<EmailGate experience="redness" onDone={onDone} />);
  fireEvent.change(screen.getByPlaceholderText("you@example.com"), { target: { value: email } });
  fireEvent.submit(document.querySelector("form")!);
  return onDone;
}

describe("Example email addresses are refused at sign-up and at the email step before results", () => {
  it("A visitor can't create an account with name@example.com", async () => {
    await signUpWith("name@example.com");
    expect(await screen.findByText(/real email address/)).toBeTruthy();
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it("A visitor can create an account with a real address", async () => {
    await signUpWith("ada@rosemail.co");
    await waitFor(() => expect(mocks.signUp).toHaveBeenCalledWith(expect.objectContaining({ email: "ada@rosemail.co" })));
  });

  it("A visitor can't unlock results with name@example.org at the email step", async () => {
    const onDone = await emailStepWith("name@example.org");
    expect(await screen.findByText(/real email address/)).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("A visitor can unlock results with a real address at the email step", async () => {
    const onDone = await emailStepWith("ada@rosemail.co");
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ email: "ada@rosemail.co" }));
  });

  it("A script that skips the form can't save an example address as a results email", async () => {
    const send = submitEmail as unknown as (i: { data: unknown }) => Promise<unknown>;
    await expect(send({ data: { email: "Bot@Mail.Example.com", experience: "redness" } })).rejects.toThrow();
    await expect(send({ data: { email: "bot@probe.test", experience: "redness" } })).rejects.toThrow();
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("A person can't create a RoseaSkin account with name@example.com, and can with a real address", () => {
    expect(credentialProblem("name@example.com", "a-long-password", true)).toMatch(/real email address/);
    expect(credentialProblem("ada@rosemail.co", "a-long-password", true)).toBe("");
  });

  it("The RoseaSkin phone app refuses the same example addresses as Rose AI", () => {
    for (const email of ["a@example.com", "a@mail.example.org", "a@probe.test", "a@x.invalid", "a@localhost", "ada@rosemail.co", "a@examples.com", "a@contest.io"]) {
      expect(phoneRefuses(email)).toBe(isReservedEmail(email));
    }
  });
});
