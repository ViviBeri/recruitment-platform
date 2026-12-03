import { describe, expect, it } from "vitest";
import { createSupabaseClient } from "./supabase";

describe("createSupabaseClient", () => {
  it("returns null when configuration is missing", () => {
    expect(createSupabaseClient(undefined, undefined)).toBeNull();
    expect(createSupabaseClient("https://project.supabase.co", "")).toBeNull();
  });

  it("rejects invalid and non-web protocols", () => {
    expect(createSupabaseClient("not-a-url", "public-anon-key")).toBeNull();
    expect(createSupabaseClient("javascript:alert(1)", "public-anon-key")).toBeNull();
  });

  it("creates a client from a valid URL and public key", () => {
    expect(
      createSupabaseClient("https://project.supabase.co", "public-anon-key"),
    ).not.toBeNull();
  });
});
