import { useEffect, useState, type FormEvent } from "react";
import { readCandidateProfile, updateCandidateProfile, type CandidateProfile } from "../lib/candidateProfile";
import { supabase } from "../lib/supabase";
import { signOutCandidate } from "../lib/auth";
import { useAuth } from "../lib/AuthProvider";
import ResumeUpload from "./ResumeUpload";

export default function CandidateProfileWorkspace() {
  const { session, profileCache, cacheProfile } = useAuth();
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    if (!supabase || !session?.user.id) {
      setLoading(false);
      return;
    }
    if (profileCache?.id === session.user.id) {
      setProfile(profileCache);
      setLoading(false);
      return;
    }
    void readCandidateProfile(supabase, session.user.id).then((data) => {
      if (active) {
        setProfile(data);
        if (data) cacheProfile(data);
      }
    }).catch(() => {
      if (active) setMessage("Unable to load your profile.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [session?.user.id, profileCache, cacheProfile]);

  async function handleSignOut() {
    if (!supabase) return;
    setSigningOut(true);
    await signOutCandidate(supabase.auth);
    setSigningOut(false);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !profile) return;
    setSaving(true);
    setMessage("");
    try {
      const updated = await updateCandidateProfile(supabase, profile);
      setProfile(updated);
      cacheProfile(updated);
      setMessage("Profile saved.");
    } catch {
      setMessage("Unable to save your profile. Check the fields and try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="site-shell"><p role="status">Loading your profile…</p></main>;
  if (!profile) return <main className="site-shell"><p role="alert">{message || "Your profile is unavailable."}</p></main>;

  return (
    <main className="site-shell profile-section">
      <p className="eyebrow">PRIVATE CANDIDATE WORKSPACE</p>
      <div className="profile-heading"><h1>My profile</h1><button type="button" onClick={() => void handleSignOut()} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button></div>
      <p className="profile-intro">Your profile is loaded and saved through Supabase. Database row-level security remains authoritative.</p>
      <form className="profile-form" onSubmit={save}>
        <div className="profile-fields">
          <label><span>Full name</span><input required maxLength={100} value={profile.full_name} onChange={(event) => setProfile({ ...profile, full_name: event.target.value })} /></label>
          <label><span>Phone</span><input type="tel" maxLength={20} value={profile.phone ?? ""} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></label>
          <label><span>Account email</span><input value={session?.user.email ?? ""} readOnly /></label>
        </div>
        <div className="profile-actions"><a href="#/">Back to jobs</a><button type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button></div>
        {message && <p className="profile-success" role="status">{message}</p>}
      </form>
      <ResumeUpload />
    </main>
  );
}
