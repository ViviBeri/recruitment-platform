export type JobPreview = {
  id: string;
  title: string;
  employer: string;
  location: string;
  category: string;
  employmentType: string;
  summary: string;
};

export type JobFilters = {
  query: string;
  location: string;
  category: string;
};

export const sampleJobs: JobPreview[] = [
  {
    id: "sample-01",
    title: "Customer Support Associate",
    employer: "Sample Employer 01",
    location: "Puducherry",
    category: "Customer Support",
    employmentType: "Full-time",
    summary: "Demonstration listing for the recruitment platform preview.",
  },
  {
    id: "sample-02",
    title: "Junior Accounts Assistant",
    employer: "Sample Employer 02",
    location: "Ariyankuppam",
    category: "Accounts",
    employmentType: "Full-time",
    summary: "Demonstration listing for the recruitment platform preview.",
  },
  {
    id: "sample-03",
    title: "Front Desk Executive",
    employer: "Sample Employer 03",
    location: "Lawspet",
    category: "Administration",
    employmentType: "Full-time",
    summary: "Demonstration listing for the recruitment platform preview.",
  },
];

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase("en-IN");
}

export function filterJobs(
  jobs: readonly JobPreview[],
  filters: JobFilters,
): JobPreview[] {
  const query = normalize(filters.query);
  const location = normalize(filters.location);
  const category = normalize(filters.category);

  return jobs.filter((job) => {
    const searchableText = normalize(
      [job.title, job.employer, job.location, job.category, job.summary].join(" "),
    );

    return (
      (!query || searchableText.includes(query)) &&
      (!location || normalize(job.location).includes(location)) &&
      (!category || normalize(job.category) === category)
    );
  });
}
