import { describe, expect, it } from "vitest";
import { filterJobs, sampleJobs } from "./jobs";

describe("filterJobs", () => {
  it("returns all preview jobs when filters are empty", () => {
    expect(filterJobs(sampleJobs, { query: "", location: "", category: "" })).toHaveLength(3);
  });

  it("matches a search term across job title and employer", () => {
    expect(
      filterJobs(sampleJobs, { query: "support", location: "", category: "" }).map((job) => job.id),
    ).toEqual(["sample-01"]);
  });

  it("matches location without case sensitivity", () => {
    expect(
      filterJobs(sampleJobs, { query: "", location: "PUDUCHERRY", category: "" }).map((job) => job.id),
    ).toEqual(["sample-01"]);
  });

  it("matches the selected category exactly", () => {
    expect(
      filterJobs(sampleJobs, { query: "", location: "", category: "Accounts" }).map((job) => job.id),
    ).toEqual(["sample-02"]);
  });

  it("returns no results for an unmatched query", () => {
    expect(filterJobs(sampleJobs, { query: "nonexistent", location: "", category: "" })).toEqual([]);
  });
});
