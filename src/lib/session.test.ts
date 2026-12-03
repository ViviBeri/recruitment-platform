import { describe, expect, it } from "vitest";
import type { Session } from "@supabase/supabase-js";
import { authReducer, initialAuthState } from "./session";

const sessionA = { user: { id: "candidate-a" } } as Session;
const profileA = { id: "candidate-a", full_name: "Candidate A", phone: null };

describe("auth session state", () => {
  it("clears cached profile data on sign-out", () => {
    const signedIn = authReducer(initialAuthState, { type: "SESSION_CHANGED", session: sessionA });
    const cached = authReducer(signedIn, { type: "PROFILE_CACHED", profile: profileA });
    expect(cached.profileCache).toEqual(profileA);
    expect(authReducer(cached, { type: "SESSION_CHANGED", session: null })).toEqual(initialAuthState);
  });

  it("clears one user's cached profile when another user signs in", () => {
    const cached = authReducer(
      authReducer(authReducer(initialAuthState, { type: "SESSION_CHANGED", session: sessionA }), { type: "PROFILE_CACHED", profile: profileA }),
      { type: "SESSION_CHANGED", session: { user: { id: "candidate-b" } } as Session },
    );
    expect(cached.profileCache).toBeNull();
  });

  it("retains cache during token refresh for the same user", () => {
    const cached = authReducer(
      authReducer(authReducer(initialAuthState, { type: "SESSION_CHANGED", session: sessionA }), { type: "PROFILE_CACHED", profile: profileA }),
      { type: "SESSION_CHANGED", session: { user: { id: "candidate-a" } } as Session },
    );
    expect(cached.profileCache).toEqual(profileA);
  });
});
