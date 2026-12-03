export type CandidateProfileDraft = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  skills: string;
  education: string;
  experience: string;
  summary: string;
};

export type CandidateProfileErrors = Partial<Record<keyof CandidateProfileDraft, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_PHONE_PATTERN = /^[6-9]\d{9}$/;

export function validateCandidateProfile(
  draft: CandidateProfileDraft,
): CandidateProfileErrors {
  const errors: CandidateProfileErrors = {};
  const fullName = draft.fullName.trim();
  const email = draft.email.trim();
  const phone = draft.phone.replace(/[\s-]/g, "");

  if (fullName.length < 2) {
    errors.fullName = "Enter your name (at least 2 characters).";
  } else if (fullName.length > 100) {
    errors.fullName = "Name must be 100 characters or fewer.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  } else if (email.length > 254) {
    errors.email = "Email address must be 254 characters or fewer.";
  }

  if (phone && !INDIAN_PHONE_PATTERN.test(phone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number.";
  }

  if (!draft.location.trim()) {
    errors.location = "Enter your preferred work location.";
  }

  if (draft.headline.trim().length > 120) {
    errors.headline = "Headline must be 120 characters or fewer.";
  }

  if (draft.summary.trim().length > 1000) {
    errors.summary = "Summary must be 1,000 characters or fewer.";
  }

  return errors;
}
