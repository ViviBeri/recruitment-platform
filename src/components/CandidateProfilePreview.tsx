import { useState, type FormEvent } from "react";
import {
  validateCandidateProfile,
  type CandidateProfileDraft,
} from "../domain/candidateProfile";

const emptyDraft: CandidateProfileDraft = {
  fullName: "",
  email: "",
  phone: "",
  location: "Puducherry",
  headline: "",
  skills: "",
  education: "",
  experience: "",
  summary: "",
};

function CandidateProfilePreview() {
  const [draft, setDraft] = useState<CandidateProfileDraft>(emptyDraft);
  const [errors, setErrors] = useState<ReturnType<typeof validateCandidateProfile>>({});
  const [validated, setValidated] = useState(false);

  function updateField(field: keyof CandidateProfileDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setValidated(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCandidateProfile(draft);
    setErrors(nextErrors);
    setValidated(Object.keys(nextErrors).length === 0);
  }

  return (
    <section className="profile-section" id="candidate-profile" aria-labelledby="profile-title">
      <div className="section-heading profile-heading">
        <div>
          <p className="eyebrow">CANDIDATE WORKSPACE · PREVIEW</p>
          <h2 id="profile-title">Build your candidate profile</h2>
          <p className="profile-intro">
            Enter a few details to test the profile form and its validation.
          </p>
        </div>
        <span className="preview-pill">Local only</span>
      </div>

      <form className="profile-form" onSubmit={handleSubmit} noValidate>
        <div className="profile-fields">
          <label>
            <span>Full name <b aria-hidden="true">*</b></span>
            <input
              autoComplete="name"
              value={draft.fullName}
              onChange={(event) => updateField("fullName", event.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "profile-name-error" : undefined}
            />
            {errors.fullName && <small className="field-error" id="profile-name-error">{errors.fullName}</small>}
          </label>
          <label>
            <span>Email address <b aria-hidden="true">*</b></span>
            <input
              type="email"
              autoComplete="email"
              value={draft.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "profile-email-error" : undefined}
            />
            {errors.email && <small className="field-error" id="profile-email-error">{errors.email}</small>}
          </label>
          <label>
            <span>Mobile number</span>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit Indian mobile number"
              value={draft.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "profile-phone-error" : undefined}
            />
            {errors.phone && <small className="field-error" id="profile-phone-error">{errors.phone}</small>}
          </label>
          <label>
            <span>Preferred work location <b aria-hidden="true">*</b></span>
            <input
              autoComplete="address-level2"
              value={draft.location}
              onChange={(event) => updateField("location", event.target.value)}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? "profile-location-error" : undefined}
            />
            {errors.location && <small className="field-error" id="profile-location-error">{errors.location}</small>}
          </label>
          <label className="profile-wide">
            <span>Professional headline</span>
            <input
              maxLength={121}
              placeholder="e.g. Customer support executive"
              value={draft.headline}
              onChange={(event) => updateField("headline", event.target.value)}
              aria-invalid={Boolean(errors.headline)}
              aria-describedby={errors.headline ? "profile-headline-error" : undefined}
            />
            {errors.headline && <small className="field-error" id="profile-headline-error">{errors.headline}</small>}
          </label>
          <label>
            <span>Key skills</span>
            <input
              placeholder="Separate skills with commas"
              value={draft.skills}
              onChange={(event) => updateField("skills", event.target.value)}
            />
          </label>
          <label>
            <span>Education</span>
            <input
              placeholder="Highest qualification"
              value={draft.education}
              onChange={(event) => updateField("education", event.target.value)}
            />
          </label>
          <label className="profile-wide">
            <span>Work experience</span>
            <input
              placeholder="e.g. 2 years in customer support"
              value={draft.experience}
              onChange={(event) => updateField("experience", event.target.value)}
            />
          </label>
          <label className="profile-wide">
            <span>Professional summary</span>
            <textarea
              rows={4}
              maxLength={1001}
              placeholder="Briefly describe your experience and strengths."
              value={draft.summary}
              onChange={(event) => updateField("summary", event.target.value)}
              aria-invalid={Boolean(errors.summary)}
              aria-describedby={errors.summary ? "profile-summary-error" : undefined}
            />
            {errors.summary && <small className="field-error" id="profile-summary-error">{errors.summary}</small>}
          </label>
        </div>
        <div className="profile-actions">
          <p><b>*</b> Required fields</p>
          <button type="submit">Validate profile <span aria-hidden="true">→</span></button>
        </div>
        {validated && (
          <p className="profile-success" role="status">
            Profile fields passed local validation. Nothing has been saved or sent.
          </p>
        )}
        <p className="profile-privacy">
          Preview only: details remain in this page's temporary state. Refreshing clears them.
          Do not enter sensitive personal information. Account creation and secure profile storage are not connected.
        </p>
      </form>
    </section>
  );
}

export default CandidateProfilePreview;
