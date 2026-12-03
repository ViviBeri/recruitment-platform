import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export function createSupabaseClient(
  url: string | undefined,
  anonKey: string | undefined,
): SupabaseClient<Database> | null {
  const normalizedUrl = url?.trim();
  const normalizedKey = anonKey?.trim();

  if (!normalizedUrl || !normalizedKey) {
    return null;
  }

  try {
    const parsedUrl = new URL(normalizedUrl);
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      return null;
    }
    if (!parsedUrl.hostname) {
      return null;
    }
  } catch {
    return null;
  }

  return createClient<Database>(normalizedUrl, normalizedKey);
}

export const supabase = createSupabaseClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export const isSupabaseConfigured = supabase !== null;
