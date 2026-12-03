import type { User } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

type AuthApi = SupabaseClient<Database>["auth"];
export type AuthResult =
  | { ok: true; user: User | null }
  | { ok: false; message: string };

export const GENERIC_AUTH_ERROR = "Unable to complete authentication. Check your details and try again.";

export async function signUpCandidate(auth: AuthApi | null, email: string, password: string, fullName: string): Promise<AuthResult> {
  if (!auth) return { ok: false, message: "Account service is not configured." };
  try {
    const { data, error } = await auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim(), role: "candidate" } },
    });
    if (error) return { ok: false, message: GENERIC_AUTH_ERROR };
    return { ok: true, user: data.session ? data.user : null };
  } catch {
    return { ok: false, message: GENERIC_AUTH_ERROR };
  }
}

export async function signInCandidate(auth: AuthApi | null, email: string, password: string): Promise<AuthResult> {
  if (!auth) return { ok: false, message: "Account service is not configured." };
  try {
    const { data, error } = await auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, message: GENERIC_AUTH_ERROR };
    return { ok: true, user: data.session ? data.user : null };
  } catch {
    return { ok: false, message: GENERIC_AUTH_ERROR };
  }
}

export async function signOutCandidate(auth: AuthApi | null): Promise<AuthResult> {
  if (!auth) return { ok: false, message: "Account service is not configured." };
  try {
    const { error } = await auth.signOut();
    if (error) return { ok: false, message: GENERIC_AUTH_ERROR };
    return { ok: true, user: null };
  } catch {
    return { ok: false, message: GENERIC_AUTH_ERROR };
  }
}
