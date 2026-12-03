import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { readCandidateProfile, updateCandidateProfile } from "./candidateProfile";

function fakeClient(result: unknown) {
  const single = vi.fn().mockResolvedValue(result);
  const maybeSingle = vi.fn().mockResolvedValue(result);
  const eq = vi.fn(() => ({ maybeSingle, single, select }));
  const select = vi.fn(() => ({ eq, single }));
  const update = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select, update }));
  return { from, select, eq, update, single, maybeSingle } as unknown as SupabaseClient<Database>;
}

describe("candidate profile data access", () => {
  it("reads only the authenticated profile projection through the profiles table", async () => {
    const client = fakeClient({ data: { id: "a", full_name: "Candidate A", phone: null }, error: null });
    await readCandidateProfile(client, "a");
    expect(client.from).toHaveBeenCalledWith("profiles");
    expect(client.select).toHaveBeenCalledWith("id, full_name, phone");
    expect(client.eq).toHaveBeenCalledWith("id", "a");
  });

  it("writes only profile fields and lets database RLS decide authorization", async () => {
    const client = fakeClient({ data: { id: "a", full_name: "Candidate A", phone: null }, error: null });
    await updateCandidateProfile(client, { full_name: " Candidate A ", phone: " " });
    expect(client.update).toHaveBeenCalledWith({ full_name: "Candidate A", phone: null });
  });

  it("returns a generic failure when the database denies the operation", async () => {
    const client = fakeClient({ data: null, error: new Error("row-level security policy") });
    await expect(updateCandidateProfile(client, { full_name: "Candidate A", phone: null })).rejects.toThrow("Unable to save your profile.");
  });
});
