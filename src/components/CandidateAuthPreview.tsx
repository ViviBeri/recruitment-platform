import { useState, type FormEvent } from "react";
import { validateAuthDraft, type AuthDraft, type AuthMode } from "../domain/auth";

const emptyDraft: AuthDraft = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function CandidateAuthPreview() {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [draft, setDraft] = useState<AuthDraft>(emptyDraft);
  const [errors, setErrors] = useState<ReturnType<typeof validateAuthDraft>>({});
  const [validated, setValidated] = useState(false);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setDraft(emptyDraft);
    setErrors({});
    setValidated(false);
  }

  function updateField(field: keyof AuthDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setValidated(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateAuthDraft(mode, draft);
    setErrors(nextErrors);
    setValidated(Object.keys(nextErrors).length === 0);
  }

  return (
    <section className="auth-section" id="candidate-access" aria-labelledby="auth-title">
      <div className="section-heading profile-heading">
        <div>
          <p className="eyebrow">CANDIDATE ACCESS · PREVIEW</p>
          <h2 id="auth-title">Candidate account access</h2>
          <p className="profile-intro">Review the sign-in and registration experience before connecting a real identity provider.</p>
        </div>
        <span className="preview-pill">Not connected</span>
      </div>

      <div className="auth-card">
        <div className="auth-tabs" role="group" aria-label="Account access mode">
          <button type="button" className={mode === "sign-in" ? "auth-tab active" : "auth-tab"} aria-pressed={mode === "sign-in"} onClick={() => changeMode("sign-in")}>Sign in</button>
          <button type="button" className={mode === "sign-up" ? "auth-tab active" : "auth-tab"} aria-pressed={mode === "sign-up"} onClick={() => changeMode("sign-up")}>Create account</button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {mode === "sign-up" && (
            <label>
              <span>Full name <b aria-hidden="true">*</b></span>
              <input autoComplete="name" value={draft.fullName} onChange={(event) => updateField("fullName", event.target.value)} aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "auth-name-error" : undefined} />
              {errors.fullName && <small className="field-error" id="auth-name-error">{errors.fullName}</small>}
            </label>
          )}
          <label>
            <span>Email address <b aria-hidden="true">*</b></span>
            <input type="email" autoComplete="email" value={draft.email} onChange={(event) => updateField("email", event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "auth-email-error" : undefined} />
            {errors.email && <small className="field-error" id="auth-email-error">{errors.email}</small>}
          </label>
          <label>
            <span>Password <b aria-hidden="true">*</b></span>
            <input type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} value={draft.password} onChange={(event) => updateField("password", event.target.value)} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "auth-password-error" : "auth-password-help"} />
            {errors.password && <small className="field-error" id="auth-password-error">{errors.password}</small>}
            {mode === "sign-up" && <small className="auth-help" id="auth-password-help">Use at least 12 characters. This is preview validation only.</small>}
          </label>
          {mode === "sign-up" && (
            <label>
              <span>Confirm password <b aria-hidden="true">*</b></span>
              <input type="password" autoComplete="new-password" value={draft.confirmPassword} onChange={(event) => updateField("confirmPassword", event.target.value)} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? "auth-confirm-error" : undefined} />
              {errors.confirmPassword && <small className="field-error" id="auth-confirm-error">{errors.confirmPassword}</small>}
            </label>
          )}
          <button className="auth-submit" type="submit">{mode === "sign-in" ? "Validate sign-in form" : "Validate registration form"} <span aria-hidden="true">→</span></button>
          {validated && <p className="profile-success" role="status">Form validation passed. No sign-in, account creation or network request occurred.</p>}
        </form>
        <p className="auth-warning">Development preview only. Do not enter a real password or personal account details. Values remain in temporary page memory and are cleared when you switch modes or refresh.</p>
      </div>
    </section>
  );
}

export default CandidateAuthPreview;
