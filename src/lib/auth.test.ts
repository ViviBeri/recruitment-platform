import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { GENERIC_AUTH_ERROR, signInCandidate, signOutCandidate, signUpCandidate } from "./auth";

function fakeAuth(overrides: Record<string, unknown> = {}) {
  return {
    signUp: vi.fn().mockResolvedValue({ data: { user: { id: "candidate-a" }, session: { access_token: "test-token" } }, error: null }),
    signInWithPassword: vi.fn().mockResolvedValue({ data: { user: { id: "candidate-a" } }, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    ...overrides,
  } as unknown as SupabaseClient<Database>["auth"];
}

describe("candidate authentication service", () => {
  it("sends candidate metadata on sign-up", async () => {
    const auth = fakeAuth();
    const result = await signUpCandidate(auth, " a@example.test ", "long-password-12", " A Candidate ");
    expect(result.ok).toBe(true);
    expect(auth.signUp).toHaveBeenCalledWith({
      email: "a@example.test",
      password: "long-password-12",
      options: { data: { full_name: "A Candidate", role: "candidate" } },
    });
  });

  it("does not treat confirmation-only registration as an authenticated session", async () => {
    const auth = fakeAuth({ signUp: vi.fn().mockResolvedValue({ data: { user: { id: "candidate-a" }, session: null }, error: null }) });
    expect(await signUpCandidate(auth, "a@example.test", "long-password-12", "Candidate A")).toEqual({ ok: true, user: null });
  });

  it("maps invalid credentials to one generic message", async () => {
    const auth = fakeAuth({ signInWithPassword: vi.fn().mockResolvedValue({ data: { user: null }, error: new Error("Invalid login credentials") }) });
    const result = await signInCandidate(auth, "a@example.test", "wrong-password");
    expect(result).toEqual({ ok: false, message: GENERIC_AUTH_ERROR });
  });

  it("signs out without returning session data", async () => {
    const auth = fakeAuth();
    expect(await signOutCandidate(auth)).toEqual({ ok: true, user: null });
    expect(auth.signOut).toHaveBeenCalledOnce();
  });

  it("fails closed when the client is not configured", async () => {
    expect((await signInCandidate(null, "a@example.test", "password")).ok).toBe(false);
    expect((await signUpCandidate(null, "a@example.test", "password-long", "A")).ok).toBe(false);
    expect((await signOutCandidate(null)).ok).toBe(false);
  });
});
