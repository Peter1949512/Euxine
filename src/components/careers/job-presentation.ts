import type { EngineeringJob, JobSourceStatus } from "@/lib/jobs";

const utcDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const utcDateTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "numeric",
  timeZoneName: "short",
});

export const jobFilterKeys = ["q", "employer", "discipline", "location", "seniority"] as const;
export const jobSearchKeys = [...jobFilterKeys, "page", "limit"] as const;
export type JobFilterKey = typeof jobFilterKeys[number];
export type JobListing = Pick<EngineeringJob, "id" | "title" | "employer" | "location" | "seniority" | "discipline" | "postedAt" | "deadline" | "deadlinePending">;

export const jobsPerPage = 20;

export type JobSearchResult = {
  listings: JobListing[];
  sources: JobSourceStatus[];
  total: number;
  matches: number;
  page: number;
};

export function copyJobSearch(params: { get(key: string): string | null }) {
  const search = new URLSearchParams();
  for (const key of jobSearchKeys) {
    const value = params.get(key)?.slice(0, 160);
    if (value) search.set(key, value);
  }
  return search;
}

export function jobDate(value: string | null) {
  const timestamp = value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? utcDate.format(timestamp) : null;
}

export function jobDeadline(value: string | null) {
  const timestamp = value ? Date.parse(value) : NaN;
  if (value?.includes("T") && Number.isFinite(timestamp)) return utcDateTime.format(timestamp);
  return jobDate(value) ?? "Deadline not listed";
}
