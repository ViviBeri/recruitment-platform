import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export type CandidateProfile = Pick<Database["public"]["Tables"]["profiles"]["Row"], "id" | "full_name" | "phone">;
type Client = SupabaseClient<Database>;

export async function readCandidateProfile(client: Client, userId: string): Promise<CandidateProfile | null> {
  const { data, error } = await client
    .from("profiles")
    .select("id, full_name, phone")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error("Unable to load your profile.");
  return data;
}

export async function updateCandidateProfile(
  client: Client,
  profile: Pick<CandidateProfile, "id" | "full_name" | "phone">,
): Promise<CandidateProfile> {
  const { data, error } = await client
    .from("profiles")
    .update({ full_name: profile.full_name.trim(), phone: profile.phone?.trim() || null })
    .eq("id", profile.id)
    .select("id, full_name, phone")
    .single();
  if (error || !data) throw new Error("Unable to save your profile.");
  return data;
}
