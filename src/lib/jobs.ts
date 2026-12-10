export const engineeringDisciplines = [
  "CAD & mechanical design",
  "Structures & FEA",
  "Aerodynamics & CFD",
  "Thermal",
  "Propulsion",
  "Avionics",
  "Guidance, navigation & control",
  "Systems engineering",
  "Test & validation",
  "Manufacturing & quality",
  "Software & simulation",
  "Other engineering",
] as const;

export const jobSeniorities = [
  "Internship", "Entry-level", "Mid-level", "Senior", "Lead / staff", "Unspecified",
] as const;

export type EngineeringDiscipline = (typeof engineeringDisciplines)[number];
export type JobSeniority = (typeof jobSeniorities)[number];

export interface EngineeringJob {
  id: string;
  title: string;
  employer: string;
  location: string;
  discipline: EngineeringDiscipline;
  seniority: JobSeniority;
  postedAt: string | null;
  updatedAt: string | null;
  deadline: string | null;
  deadlinePending?: boolean;
  description: string | null;
  sourceUrl: string;
  applyUrl: string;
}

export interface JobSourceStatus {
  employer: string;
  url: string;
  status: "fresh" | "stale" | "unavailable";
  checkedAt: string | null;
  count: number;
}

export interface EngineeringJobFeed {
  jobs: EngineeringJob[];
  sources: JobSourceStatus[];
}

export interface EngineeringJobDetail extends EngineeringJob {
  sourceStatus: "fresh" | "stale";
  checkedAt: string | null;
}
