import { useState, type FormEvent } from "react";
import { validateAuthDraft, type AuthDraft, type AuthMode } from "../domain/auth";
import { signInCandidate, signOutCandidate, signUpCandidate } from "../lib/auth";
import { useAuth } from "../lib/AuthProvider";
import { supabase } from "../lib/supabase";
import { safeReturnPath } from "../lib/routeGuard";

const emptyDraft: AuthDraft = { fullName: "", email: "", password: "", confirmPassword: "" };

function CandidateAuthPreview() {
  const { session } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [draft, setDraft] = useState<AuthDraft>(emptyDraft);
  const [errors, setErrors] = useState<ReturnType<typeof validateAuthDraft>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setDraft(emptyDraft);
    setErrors({});
    setMessage("");
  }

  function updateField(field: keyof AuthDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateAuthDraft(mode, draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setPending(true);
    setMessage("");
    try {
      const result = mode === "sign-in"
        ? await signInCandidate(supabase?.auth ?? null, draft.email, draft.password)
        : await signUpCandidate(supabase?.auth ?? null, draft.email, draft.password, draft.fullName);
      setDraft(emptyDraft);
      setErrors({});
      if (!result.ok) {
        setMessage(result.message);
      } else if (!result.user?.id && mode === "sign-up") {
        setMessage("If the address can be registered, a confirmation message will be sent.");
      } else if (!result.user?.id) {
        setMessage("Unable to complete authentication. Check your details and try again.");
      } else {
        setMessage("Authentication successful.");
        const params = new URLSearchParams(window.location.hash.split("?")[1] ?? "");
        const next = safeReturnPath(params.get("next"));
        window.location.hash = next;
      }
    } finally {
      setPending(false);
    }
  }

  async function handleSignOut() {
    setPending(true);
    setMessage("");
    const result = await signOutCandidate(supabase?.auth ?? null);
    setMessage(result.ok ? "You have been signed out." : result.message);
    setDraft(emptyDraft);
    setPending(false);
  }

  return (
    <section className="auth-section" id="candidate-access" aria-labelledby="auth-title">
      <div className="section-heading profile-heading">
        <div><p className="eyebrow">CANDIDATE ACCESS</p><h2 id="auth-title">Candidate account access</h2><p className="profile-intro">Secure email and password authentication powered by Supabase.</p></div>
        <span className="preview-pill">{session ? "Signed in" : "Supabase Auth"}</span>
      </div>
      <div className="auth-card">
        {session ? (
          <div>
            <p>Signed in as {session.user.email ?? "candidate"}.</p>
            <a href="#/account/profile">Open my protected profile</a>
            <p><button className="auth-submit" type="button" disabled={pending} onClick={() => void handleSignOut()}>{pending ? "Signing out…" : "Sign out"}</button></p>
          </div>
        ) : (
          <>
            <div className="auth-tabs" role="group" aria-label="Account access mode">
              <button type="button" className={mode === "sign-in" ? "auth-tab active" : "auth-tab"} aria-pressed={mode === "sign-in"} onClick={() => changeMode("sign-in")}>Sign in</button>
              <button type="button" className={mode === "sign-up" ? "auth-tab active" : "auth-tab"} aria-pressed={mode === "sign-up"} onClick={() => changeMode("sign-up")}>Create account</button>
            </div>
            <form className="auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
              {mode === "sign-up" && <label><span>Full name *</span><input autoComplete="name" value={draft.fullName} onChange={(event) => updateField("fullName", event.target.value)} aria-invalid={Boolean(errors.fullName)} />{errors.fullName && <small className="field-error">{errors.fullName}</small>}</label>}
              <label><span>Email address *</span><input type="email" autoComplete="email" value={draft.email} onChange={(event) => updateField("email", event.target.value)} aria-invalid={Boolean(errors.email)} />{errors.email && <small className="field-error">{errors.email}</small>}</label>
              <label><span>Password *</span><input type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} value={draft.password} onChange={(event) => updateField("password", event.target.value)} aria-invalid={Boolean(errors.password)} />{errors.password && <small className="field-error">{errors.password}</small>}{mode === "sign-up" && <small className="auth-help">At least 12 characters. Supabase Auth enforces the same minimum.</small>}</label>
              {mode === "sign-up" && <label><span>Confirm password *</span><input type="password" autoComplete="new-password" value={draft.confirmPassword} onChange={(event) => updateField("confirmPassword", event.target.value)} aria-invalid={Boolean(errors.confirmPassword)} />{errors.confirmPassword && <small className="field-error">{errors.confirmPassword}</small>}</label>}
              <button className="auth-submit" type="submit" disabled={pending}>{pending ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}</button>
            </form>
          </>
        )}
        {message && <p className="profile-success" role="status">{message}</p>}
        <p className="auth-warning">Never share your password. Authentication errors are intentionally generic to avoid revealing whether an account exists.</p>
      </div>
    </section>
  );
}
export default CandidateAuthPreview;
