"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { engineeringDisciplines, jobSeniorities, type EngineeringJob, type JobSourceStatus } from "@/lib/jobs";
import styles from "@/app/careers/careers.module.css";
import { jobDate, jobDeadline, jobFilterKeys, jobSearchKeys, type JobFilterKey } from "./job-presentation";

const pageSize = 20;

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

type JobListing = Pick<EngineeringJob, "id" | "title" | "employer" | "location" | "seniority" | "discipline" | "postedAt" | "deadline">;

export function JobsBoard({ listings, sources }: { listings: JobListing[]; sources: JobSourceStatus[] }) {
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const employer = params.get("employer") ?? "";
  const discipline = params.get("discipline") ?? "";
  const location = params.get("location") ?? "";
  const seniority = params.get("seniority") ?? "";
  const isFiltered = jobFilterKeys.some((key) => Boolean(params.get(key)));
  const savedSearch = new URLSearchParams();
  for (const key of jobSearchKeys) {
    const value = params.get(key);
    if (value) savedSearch.set(key, value);
  }
  const queryString = savedSearch.size ? `?${savedSearch}` : "";
  const limit = Math.max(pageSize, Number.parseInt(params.get("limit") ?? "", 10) || pageSize);
  const employers = [...new Set(listings.map((job) => job.employer))].sort((a, b) => a.localeCompare(b));
  const selectedEmployer = employers.includes(employer) ? employer : "";
  const selectedDiscipline = engineeringDisciplines.find((item) => item === discipline) ?? "";
  const selectedSeniority = jobSeniorities.find((item) => item === seniority) ?? "";
  const searchWords = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const locationQuery = location.trim().toLowerCase();
  const staleEmployers = new Set(sources.filter(({ status }) => status === "stale").map(({ employer }) => employer));
  const matches = listings.filter((job) => {
    const searchable = `${job.title} ${job.employer} ${job.discipline} ${job.location}`.toLowerCase();
    return (!selectedEmployer || job.employer === selectedEmployer)
      && (!selectedDiscipline || job.discipline === selectedDiscipline)
      && (!selectedSeniority || job.seniority === selectedSeniority)
      && job.location.toLowerCase().includes(locationQuery)
      && searchWords.every((word) => searchable.includes(word));
  });

  function updateFilter(key: JobFilterKey, value: string) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    url.searchParams.delete("limit");
    window.history.replaceState(null, "", url);
  }

  function clearFilters() {
    const url = new URL(window.location.href);
    for (const key of jobFilterKeys) url.searchParams.delete(key);
    url.searchParams.delete("limit");
    window.history.replaceState(null, "", url);
  }

  function showMore() {
    const url = new URL(window.location.href);
    url.searchParams.set("limit", String(limit + pageSize));
    window.history.replaceState(null, "", url);
  }

  return (
    <>
      <JobSources sources={sources} />
      {listings.length > 0 && (
        <div className={styles.filters} aria-label="Job filters" role="group">
          <label className={styles.control}>
            <span>Search jobs</span>
            <span className={styles.search}>
              <Search aria-hidden="true" size={15} />
              <input type="search" value={query} placeholder="Role or keyword" onChange={(event) => updateFilter("q", event.currentTarget.value)} />
            </span>
          </label>
          <SelectFilter label="Employer" value={selectedEmployer} unfiltered="All employers" options={employers} onChange={(value) => updateFilter("employer", value)} />
          <SelectFilter label="Discipline" value={selectedDiscipline} unfiltered="All disciplines" options={engineeringDisciplines} onChange={(value) => updateFilter("discipline", value)} />
          <SelectFilter label="Seniority" value={selectedSeniority} unfiltered="All levels" options={jobSeniorities} onChange={(value) => updateFilter("seniority", value)} />
          <label className={styles.control}>
            <span>Location</span>
            <input type="search" value={location} placeholder="City, region, or remote" onChange={(event) => updateFilter("location", event.currentTarget.value)} />
          </label>
        </div>
      )}
      <div className={styles.resultBar}>
        <p role="status">
          {matches.length} {matches.length === 1 ? "opening" : "openings"}
          {isFiltered && ` of ${listings.length}`}
          {matches.length > limit && ` · Showing ${limit}`}
        </p>
        {isFiltered && <button type="button" onClick={clearFilters} className={styles.textButton}>Clear filters</button>}
      </div>
      {matches.length === 0 ? (
        <p className={styles.boardMessage}>
          {listings.length > 0
            ? "No openings match these filters."
            : sources.some(({ status }) => status !== "unavailable")
              ? "No engineering openings were found in the available employer feeds."
              : "Employer feeds are temporarily unavailable."}
        </p>
      ) : (
        <ul className={styles.jobList} aria-label="Engineering job openings">
          {matches.slice(0, limit).map((job) => (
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
                    : <span>{jobDeadline(null)}</span>}
                </div>
                <ArrowRight aria-hidden="true" className={styles.jobArrow} size={17} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {matches.length > limit && (
        <button type="button" className={styles.more} onClick={showMore}>
          Show {Math.min(matches.length - limit, pageSize)} more openings
        </button>
      )}
    </>
  );
}
