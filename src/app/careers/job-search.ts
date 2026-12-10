import "server-only";

import { copyJobSearch, jobsPerPage, type JobSearchResult } from "@/components/careers/job-presentation";
import { engineeringDisciplines, jobSeniorities } from "@/lib/jobs";
import { getEngineeringJobs } from "@/lib/server/jobs";

function pageNumber(search: URLSearchParams) {
  const page = Number.parseInt(search.get("page") ?? "", 10);
  if (Number.isSafeInteger(page) && page > 0) return page;
  const legacyLimit = Number.parseInt(search.get("limit") ?? "", 10);
  return Number.isSafeInteger(legacyLimit) ? Math.max(1, Math.ceil(legacyLimit / jobsPerPage)) : 1;
}

export async function searchEngineeringJobs(params: URLSearchParams): Promise<JobSearchResult> {
  const search = copyJobSearch(params);
  const { jobs, sources } = await getEngineeringJobs();
  const employer = sources.find((source) => source.employer === search.get("employer"))?.employer;
  const discipline = engineeringDisciplines.find((item) => item === search.get("discipline"));
  const seniority = jobSeniorities.find((item) => item === search.get("seniority"));
  const searchWords = (search.get("q") ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const location = (search.get("location") ?? "").trim().toLowerCase();
  const matches = jobs.filter((job) => {
    if ((employer && job.employer !== employer)
      || (discipline && job.discipline !== discipline)
      || (seniority && job.seniority !== seniority)
      || !job.location.toLowerCase().includes(location)) return false;
    const searchable = `${job.title} ${job.employer} ${job.discipline} ${job.location}`.toLowerCase();
    return searchWords.every((word) => searchable.includes(word));
  });

  const page = Math.min(pageNumber(search), Math.max(1, Math.ceil(matches.length / jobsPerPage)));
  const from = (page - 1) * jobsPerPage;
  const listings = matches.slice(from, from + jobsPerPage).map(({ id, title, employer, location, seniority, discipline, postedAt, deadline, deadlinePending }) => ({
    id, title, employer, location, seniority, discipline, postedAt, deadline, deadlinePending,
  }));

  return { listings, sources, total: jobs.length, matches: matches.length, page };
}
