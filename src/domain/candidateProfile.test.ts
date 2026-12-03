import { describe, expect, it } from "vitest";
import { validateCandidateProfile, type CandidateProfileDraft } from "./candidateProfile";

const validDraft: CandidateProfileDraft = {
  fullName: "A Candidate",
  email: "candidate@example.com",
  phone: "9876543210",
  location: "Puducherry",
  headline: "Customer support professional",
  skills: "Communication, Excel",
  education: "BSc",
  experience: "2 years",
  summary: "Experienced in customer support.",
};

describe("validateCandidateProfile", () => {
  it("accepts a valid candidate profile", () => {
    expect(validateCandidateProfile(validDraft)).toEqual({});
  });

  it("requires a meaningful name, valid email and preferred location", () => {
    const errors = validateCandidateProfile({
      ...validDraft,
      fullName: " ",
      email: "not-an-email",
      location: "",
    });

    expect(errors.fullName).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.location).toBeDefined();
  });

  it("accepts an omitted phone number but rejects an invalid Indian mobile number", () => {
    expect(validateCandidateProfile({ ...validDraft, phone: "" }).phone).toBeUndefined();
    expect(validateCandidateProfile({ ...validDraft, phone: "12345" }).phone).toBeDefined();
  });

  it("enforces headline and summary length limits", () => {
    const errors = validateCandidateProfile({
      ...validDraft,
      headline: "h".repeat(121),
      summary: "s".repeat(1001),
    });

    expect(errors.headline).toBeDefined();
    expect(errors.summary).toBeDefined();
  });
});
