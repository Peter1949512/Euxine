"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { engineeringDisciplines, jobSeniorities, type JobSourceStatus } from "@/lib/jobs";
import styles from "@/app/careers/careers.module.css";
import { copyJobSearch, jobDate, jobDeadline, jobFilterKeys, jobsPerPage, type JobFilterKey, type JobSearchResult } from "./job-presentation";

function SelectFilter({
  label,
  value,
  unfiltered,
  options,
  onChange,
}: {
  label: string;
  value: string;
  unfiltered: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className={styles.control}>
      <span>{label}</span>
      <span className={styles.select}>
        <select value={value} onChange={(event) => onChange(event.currentTarget.value)}>
          <option value="">{unfiltered}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown aria-hidden="true" size={14} />
      </span>
    </label>
  );
}

function JobSources({ sources }: { sources: JobSourceStatus[] }) {
  const connected = sources.filter(({ status }) => status !== "unavailable").length;
  const cached = sources.filter(({ status }) => status === "stale").length;
  return (
    <details className={styles.coverage}>
      <summary>
        Job board coverage
        <span>{connected} of {sources.length} sources available{cached > 0 && ` · ${cached} cached`}</span>
      </summary>
      <ul className={styles.sourceList}>
        {sources.map((source) => (
          <li key={source.employer}>
            <span className={styles.sourceEmployer}>{source.employer}</span>
            <span>{source.status === "unavailable" ? "Unavailable" : `${source.count} engineering postings`}</span>
            <span>{source.status === "stale" ? "Last available data" : source.status === "fresh" ? "Source data" : null}
              {source.checkedAt && <> · Checked <time dateTime={source.checkedAt}>{jobDate(source.checkedAt)}</time></>}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function JobsBoard({ initialSearch, initialResult }: { initialSearch: string; initialResult: JobSearchResult }) {
  const params = copyJobSearch(useSearchParams());
  const search = params.toString();
  const queryString = search ? `?${search}` : "";
  const [latest, setLatest] = useState<{ search: string; result: JobSearchResult } | null>(null);
  const [failedSearch, setFailedSearch] = useState<string | null>(null);
  const resolved = search === initialSearch ? initialResult : latest?.search === search ? latest.result : null;
  const failed = !resolved && failedSearch === search;
  const updating = !resolved && !failed;
  const result = resolved ?? latest?.result ?? initialResult;
  const { listings, sources, total, matches, page } = result;
  const totalPages = Math.max(1, Math.ceil(matches / jobsPerPage));
  const query = params.get("q") ?? "";
  const employer = params.get("employer") ?? "";
  const discipline = params.get("discipline") ?? "";
  const location = params.get("location") ?? "";
  const seniority = params.get("seniority") ?? "";
  const isFiltered = jobFilterKeys.some((key) => Boolean(params.get(key)));
  const employers = [...new Set(sources.map((source) => source.employer))].sort((a, b) => a.localeCompare(b));
  const selectedEmployer = employers.includes(employer) ? employer : "";
  const selectedDiscipline = engineeringDisciplines.find((item) => item === discipline) ?? "";
  const selectedSeniority = jobSeniorities.find((item) => item === seniority) ?? "";
  const staleEmployers = new Set(sources.filter(({ status }) => status === "stale").map(({ employer }) => employer));
  const employerUnavailable = !!selectedEmployer && sources.some((source) => source.employer === selectedEmployer && source.status === "unavailable");

  useEffect(() => {
    if (!updating) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/careers/jobs/search${queryString}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Job search unavailable");
        const data: JobSearchResult = await response.json();
        if (!controller.signal.aborted) setLatest({ search, result: data });
      } catch {
        if (!controller.signal.aborted) setFailedSearch(search);
      }
    }, 160);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [queryString, search, updating]);

  function resetPage(url: URL) {
    url.searchParams.delete("page");
    url.searchParams.delete("limit");
  }

  function updateFilter(key: JobFilterKey, value: string) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    resetPage(url);
    setFailedSearch(null);
    window.history.replaceState(null, "", url);
  }

  function clearFilters() {
    const url = new URL(window.location.href);
    for (const key of jobFilterKeys) url.searchParams.delete(key);
    resetPage(url);
    setFailedSearch(null);
    window.history.replaceState(null, "", url);
  }

  function goToPage(nextPage: number) {
    const url = new URL(window.location.href);
    resetPage(url);
    if (nextPage > 1) url.searchParams.set("page", String(nextPage));
    setFailedSearch(null);
    window.history.replaceState(null, "", url);
    const status = document.getElementById("engineering-job-results");
    status?.scrollIntoView({ block: "start" });
    status?.focus({ preventScroll: true });
  }

  return (
    <>
      <JobSources sources={sources} />
      {(total > 0 || isFiltered) && (
        <div className={styles.filters} aria-label="Job filters" role="group">
          <label className={styles.control}>
            <span>Search jobs</span>
            <span className={styles.search}>
              <Search aria-hidden="true" size={15} />
              <input type="search" value={query} maxLength={160} placeholder="Role or keyword" onChange={(event) => updateFilter("q", event.currentTarget.value)} />
            </span>
          </label>
          <SelectFilter label="Employer" value={selectedEmployer} unfiltered="All employers" options={employers} onChange={(value) => updateFilter("employer", value)} />
          <SelectFilter label="Discipline" value={selectedDiscipline} unfiltered="All disciplines" options={engineeringDisciplines} onChange={(value) => updateFilter("discipline", value)} />
          <SelectFilter label="Seniority" value={selectedSeniority} unfiltered="All levels" options={jobSeniorities} onChange={(value) => updateFilter("seniority", value)} />
          <label className={styles.control}>
            <span>Location</span>
            <input type="search" value={location} maxLength={160} placeholder="City, region, or remote" onChange={(event) => updateFilter("location", event.currentTarget.value)} />
          </label>
        </div>
      )}
      <div className={styles.resultBar} id="engineering-job-results" tabIndex={-1}>
        <p role="status">
          {updating ? "Updating openings…" : failed ? "Opening search unavailable" : <>
            {matches} {matches === 1 ? "opening" : "openings"}
            {isFiltered && ` of ${total}`}
            {matches > jobsPerPage && ` · Showing ${(page - 1) * jobsPerPage + 1}–${(page - 1) * jobsPerPage + listings.length}`}
          </>}
        </p>
        {isFiltered && <button type="button" onClick={clearFilters} className={styles.textButton}>Clear filters</button>}
      </div>
      {failed ? (
        <p className={styles.boardMessage}>Could not update job results. <button type="button" className={styles.textButton} onClick={() => setFailedSearch(null)}>Try again</button></p>
      ) : matches === 0 && !updating ? (
        <p className={styles.boardMessage}>
          {employerUnavailable
            ? "This employer’s feed is temporarily unavailable."
            : total > 0
            ? "No openings match these filters."
            : sources.some(({ status }) => status !== "unavailable")
              ? "No engineering openings were found in the available employer feeds."
              : "Employer feeds are temporarily unavailable."}
        </p>
      ) : (
        <ul className={styles.jobList} aria-label="Engineering job openings" aria-busy={updating} inert={updating}>
          {listings.map((job) => (
            <li key={job.id}>
              <Link href={`/careers/jobs/${encodeURIComponent(job.id)}${queryString}`} prefetch={false} className={styles.jobRow}>
                <div className={styles.jobIdentity}>
                  <h3>{job.title}</h3>
                  <p>{job.employer}{job.location && ` · ${job.location}`}</p>
                </div>
                <div className={styles.jobAttributes}>
                  <span>{job.discipline}</span>
                  {job.seniority !== "Unspecified" && <span>{job.seniority}</span>}
                </div>
                <div className={styles.jobDates}>
                  {staleEmployers.has(job.employer) && <span>Cached listing</span>}
                  {job.postedAt && <span>Posted <time dateTime={job.postedAt}>{jobDate(job.postedAt)}</time></span>}
                  {job.deadline
                    ? <span>Closes <time dateTime={job.deadline}>{jobDeadline(job.deadline)}</time></span>
                    : <span>{job.deadlinePending ? "See posting for deadline" : jobDeadline(null)}</span>}
                </div>
                <ArrowRight aria-hidden="true" className={styles.jobArrow} size={17} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {totalPages > 1 && !failed && (
        <nav className={styles.pagination} aria-label="Job pages">
          {page > 1 && <button type="button" className={styles.textButton} disabled={updating} onClick={() => goToPage(page - 1)}><ArrowLeft aria-hidden="true" size={14} /> Previous page</button>}
          <span>Page {page} of {totalPages}</span>
          {page < totalPages && <button type="button" className={styles.textButton} disabled={updating} onClick={() => goToPage(page + 1)}>Next page <ArrowRight aria-hidden="true" size={14} /></button>}
        </nav>
      )}
    </>
  );
}
