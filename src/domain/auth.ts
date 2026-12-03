export type AuthMode = "sign-in" | "sign-up";

export type AuthDraft = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthErrors = Partial<Record<keyof AuthDraft, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAuthDraft(mode: AuthMode, draft: AuthDraft): AuthErrors {
  const errors: AuthErrors = {};
  const email = draft.email.trim();

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = "Enter a valid email address.";
  }

  if (!draft.password) {
    errors.password = "Enter your password.";
  } else if (mode === "sign-up" && draft.password.length < 12) {
    errors.password = "Use at least 12 characters for this preview.";
  } else if (draft.password.length > 128) {
    errors.password = "Password must be 128 characters or fewer.";
  }

  if (mode === "sign-up") {
    if (draft.fullName.trim().length < 2) {
      errors.fullName = "Enter your name (at least 2 characters).";
    } else if (draft.fullName.trim().length > 100) {
      errors.fullName = "Name must be 100 characters or fewer.";
    }

    if (draft.confirmPassword !== draft.password) {
      errors.confirmPassword = "Passwords do not match.";
    }
  }

  return errors;
}
