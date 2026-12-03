import { useState, type FormEvent } from "react";
import { validateAuthDraft, type AuthDraft, type AuthMode } from "../domain/auth";
import {
  requestPhoneVerification,
  signInCandidate,
  signOutCandidate,
  signUpCandidate,
  verifyPhoneChange,
  verifySignupEmail,
} from "../lib/auth";
import { useAuth } from "../lib/AuthProvider";
import { supabase } from "../lib/supabase";
import { safeReturnPath } from "../lib/routeGuard";

type RegistrationStep = "credentials" | "email-otp" | "phone-otp";
const emptyDraft: AuthDraft = { fullName: "", email: "", password: "", confirmPassword: "" };
const OTP_PATTERN = /^\d{6}$/;
const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;

function CandidateAuthPreview() {
  const { session } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [step, setStep] = useState<RegistrationStep>("credentials");
  const [draft, setDraft] = useState<AuthDraft>(emptyDraft);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof AuthDraft | "phone" | "otp", string>>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setStep("credentials");
    setDraft(emptyDraft);
    setPhone("");
    setOtp("");
    setErrors({});
    setMessage("");
  }

  function updateField(field: keyof AuthDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (mode === "sign-up" && step !== "credentials") {
      if (!OTP_PATTERN.test(otp)) {
        setErrors({ otp: "Enter the six-digit code." });
        return;
      }
      setPending(true);
      try {
        if (step === "email-otp") {
          const result = await verifySignupEmail(supabase?.auth ?? null, draft.email, otp);
          if (!result.ok || !result.user) {
            setMessage(result.ok ? "Unable to verify this code. Request a new code and try again." : result.message);
            return;
          }
          const phoneResult = await requestPhoneVerification(supabase?.auth ?? null, phone);
          if (!phoneResult.ok) {
            setMessage(phoneResult.message);
            return;
          }
          setOtp("");
          setStep("phone-otp");
          setMessage("Email verified. Enter the SMS code sent to your phone.");
          return;
        }

        const result = await verifyPhoneChange(supabase?.auth ?? null, phone, otp);
        if (!result.ok || !result.user) {
          setMessage(result.ok ? "Unable to verify this code. Request a new code and try again." : result.message);
          return;
        }
        const client = supabase;
        if (!client) {
          setMessage("Account service is not configured.");
          return;
        }
        const { error } = await client.from("profiles").update({ phone }).eq("id", result.user.id);
        if (error) {
          setMessage("Phone verified, but your profile could not be updated. Please sign in and update your profile.");
          return;
        }
        setMessage("Your email and phone are verified. Your account is ready.");
        setOtp("");
        window.location.hash = "/account/profile";
      } finally {
        setPending(false);
      }
      return;
    }

    const nextErrors: Partial<Record<keyof AuthDraft | "phone" | "otp", string>> = validateAuthDraft(mode, draft);
    if (mode === "sign-up") {
      if (!PHONE_PATTERN.test(phone.trim())) nextErrors.phone = "Use international format, for example +919876543210.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setPending(true);
    try {
      if (mode === "sign-in") {
        const result = await signInCandidate(supabase?.auth ?? null, draft.email, draft.password);
        if (!result.ok) {
          setMessage(result.message);
        } else if (!result.user?.id) {
          setMessage("Unable to complete authentication. Check your details and try again.");
        } else {
          setMessage("Authentication successful.");
          const params = new URLSearchParams(window.location.hash.split("?")[1] ?? "");
          window.location.hash = safeReturnPath(params.get("next"));
        }
      } else {
        const result = await signUpCandidate(supabase?.auth ?? null, draft.email, draft.password, draft.fullName);
        if (!result.ok) {
          setMessage(result.message);
        } else {
          setStep("email-otp");
          setOtp("");
          setMessage("Enter the six-digit verification code sent to your email.");
        }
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
        <div><p className="eyebrow">CANDIDATE ACCESS</p><h2 id="auth-title">Your next opportunity starts here</h2><p className="profile-intro">A secure account for your profile, resume and applications.</p></div>
        <span className="preview-pill">{session ? "Signed in" : "Secure account"}</span>
      </div>
      <div className="auth-layout">
        <aside className="auth-welcome">
          <span className="auth-welcome-mark" aria-hidden="true">PC</span>
          <p className="eyebrow">WELCOME TO PUDUCHERRY CAREERS</p>
          <h3>Make your next move with confidence.</h3>
          <p>One account to manage your candidate profile, keep your resume ready and follow your applications.</p>
          <div className="auth-trust-list"><span>✓ Email verification</span><span>✓ Phone verification</span><span>✓ Private candidate profile</span></div>
          <span className="auth-welcome-orbit auth-orbit-one" /><span className="auth-welcome-orbit auth-orbit-two" />
        </aside>
        <div className="auth-card">
          {session && !(mode === "sign-up" && step !== "credentials") ? (
            <div className="auth-signed-in">
              <p className="eyebrow">ACCOUNT ACTIVE</p>
              <h3>You’re signed in.</h3>
              <p>Signed in as {session.user.email ?? "candidate"}.</p>
              <a className="auth-submit auth-link-button" href="#/account/profile">Open my profile <span aria-hidden="true">→</span></a>
              <button className="auth-secondary" type="button" disabled={pending} onClick={() => void handleSignOut()}>{pending ? "Signing out…" : "Sign out"}</button>
            </div>
          ) : (
            <>
              {step === "credentials" && (
                <div className="auth-tabs" role="group" aria-label="Account access mode">
                  <button type="button" className={mode === "sign-in" ? "auth-tab active" : "auth-tab"} aria-pressed={mode === "sign-in"} onClick={() => changeMode("sign-in")}>Sign in</button>
                  <button type="button" className={mode === "sign-up" ? "auth-tab active" : "auth-tab"} aria-pressed={mode === "sign-up"} onClick={() => changeMode("sign-up")}>Create account</button>
                </div>
              )}
              <div className="auth-step-heading">
                <p className="eyebrow">{step === "credentials" ? (mode === "sign-in" ? "WELCOME BACK" : "GET STARTED") : step === "email-otp" ? "STEP 1 OF 2 · EMAIL" : "STEP 2 OF 2 · PHONE"}</p>
                <h3>{step === "credentials" ? (mode === "sign-in" ? "Sign in to your account" : "Create your candidate account") : step === "email-otp" ? "Verify your email" : "Verify your phone"}</h3>
                <p>{step === "email-otp" ? `Enter the code sent to ${draft.email}.` : step === "phone-otp" ? `Enter the SMS code sent to ${phone}.` : "Enter your details to continue securely."}</p>
              </div>
              <form className="auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
                {step === "credentials" && mode === "sign-up" && <label><span>Full name *</span><input autoComplete="name" value={draft.fullName} onChange={(event) => updateField("fullName", event.target.value)} aria-invalid={Boolean(errors.fullName)} />{errors.fullName && <small className="field-error">{errors.fullName}</small>}</label>}
                {step === "credentials" && <label><span>Email address *</span><input type="email" autoComplete="email" value={draft.email} onChange={(event) => updateField("email", event.target.value)} aria-invalid={Boolean(errors.email)} />{errors.email && <small className="field-error">{errors.email}</small>}</label>}
                {step === "credentials" && mode === "sign-up" && <label><span>Mobile number *</span><input type="tel" autoComplete="tel" inputMode="tel" placeholder="+919876543210" value={phone} onChange={(event) => setPhone(event.target.value)} aria-invalid={Boolean(errors.phone)} />{errors.phone && <small className="field-error">{errors.phone}</small>}<small className="auth-help">Include country code. We’ll verify this number by SMS.</small></label>}
                {step === "credentials" && <label><span>Password *</span><input type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} value={draft.password} onChange={(event) => updateField("password", event.target.value)} aria-invalid={Boolean(errors.password)} />{errors.password && <small className="field-error">{errors.password}</small>}{mode === "sign-up" && <small className="auth-help">At least 12 characters.</small>}</label>}
                {step === "credentials" && mode === "sign-up" && <label><span>Confirm password *</span><input type="password" autoComplete="new-password" value={draft.confirmPassword} onChange={(event) => updateField("confirmPassword", event.target.value)} aria-invalid={Boolean(errors.confirmPassword)} />{errors.confirmPassword && <small className="field-error">{errors.confirmPassword}</small>}</label>}
                {step !== "credentials" && <label><span>Six-digit verification code *</span><input className="otp-input" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} aria-invalid={Boolean(errors.otp)} />{errors.otp && <small className="field-error">{errors.otp}</small>}</label>}
                <button className="auth-submit" type="submit" disabled={pending}>{pending ? "Please wait…" : step === "credentials" ? (mode === "sign-in" ? "Sign in" : "Send email code") : step === "email-otp" ? "Verify email and continue" : "Verify phone and finish"}</button>
              </form>
              {step !== "credentials" && <button className="auth-back" type="button" onClick={() => { setStep(step === "phone-otp" ? "email-otp" : "credentials"); setOtp(""); setMessage(""); }}>← Back</button>}
            </>
          )}
          {message && <p className="profile-success auth-feedback" role="status">{message}</p>}
          <p className="auth-warning">Never share your password or verification code. Verification codes are processed by Supabase Auth and are never stored by this interface.</p>
        </div>
      </div>
    </section>
  );
}
export default CandidateAuthPreview;
