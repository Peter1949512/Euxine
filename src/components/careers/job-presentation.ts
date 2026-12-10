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
export const jobSearchKeys = [...jobFilterKeys, "limit"] as const;
export type JobFilterKey = typeof jobFilterKeys[number];

export function jobDate(value: string | null) {
  const timestamp = value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? utcDate.format(timestamp) : null;
}

export function jobDeadline(value: string | null) {
  const timestamp = value ? Date.parse(value) : NaN;
  if (value?.includes("T") && Number.isFinite(timestamp)) return utcDateTime.format(timestamp);
  return jobDate(value) ?? "Deadline not listed";
}
