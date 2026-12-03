import { describe, expect, it } from "vitest";
import { validateAuthDraft, type AuthDraft } from "./auth";

const validDraft: AuthDraft = {
  fullName: "A Candidate",
  email: "candidate@example.com",
  password: "correct-horse-battery",
  confirmPassword: "correct-horse-battery",
};

describe("validateAuthDraft", () => {
  it("accepts a valid sign-in draft", () => {
    expect(validateAuthDraft("sign-in", validDraft)).toEqual({});
  });

  it("requires a valid email and a password for sign-in", () => {
    const errors = validateAuthDraft("sign-in", {
      ...validDraft,
      email: "invalid",
      password: "",
    });

    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
    expect(errors.fullName).toBeUndefined();
  });

  it("requires a name and a 12-character password for sign-up", () => {
    const errors = validateAuthDraft("sign-up", {
      ...validDraft,
      fullName: " ",
      password: "short",
      confirmPassword: "short",
    });

    expect(errors.fullName).toBeDefined();
    expect(errors.password).toContain("12 characters");
  });

  it("rejects mismatched confirmation and oversized passwords", () => {
    const errors = validateAuthDraft("sign-up", {
      ...validDraft,
      confirmPassword: "different-password",
      password: "p".repeat(129),
    });

    expect(errors.password).toContain("128 characters");
    expect(errors.confirmPassword).toBeDefined();
  });
});
