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
  return {
    client: { from, select, eq, update, single, maybeSingle } as unknown as SupabaseClient<Database>,
    spies: { from, select, eq, update },
  };
}

describe("candidate profile data access", () => {
  it("reads the candidate profile projection through the profiles table", async () => {
    const { client, spies } = fakeClient({ data: { id: "a", full_name: "Candidate A", phone: null }, error: null });
    await readCandidateProfile(client, "a");
    expect(spies.from).toHaveBeenCalledWith("profiles");
    expect(spies.select).toHaveBeenCalledWith("id, full_name, phone");
    expect(spies.eq).toHaveBeenCalledWith("id", "a");
  });

  it("writes only profile fields and constrains the row while RLS remains authoritative", async () => {
    const { client, spies } = fakeClient({ data: { id: "a", full_name: "Candidate A", phone: null }, error: null });
    await updateCandidateProfile(client, { id: "a", full_name: " Candidate A ", phone: " " });
    expect(spies.update).toHaveBeenCalledWith({ full_name: "Candidate A", phone: null });
    expect(spies.eq).toHaveBeenCalledWith("id", "a");
  });

  it("returns a generic failure when the database denies the operation", async () => {
    const { client } = fakeClient({ data: null, error: new Error("row-level security policy") });
    await expect(updateCandidateProfile(client, { id: "a", full_name: "Candidate A", phone: null })).rejects.toThrow("Unable to save your profile.");
  });
});
