"use client";

import { ArrowRight, ArrowUpRight, ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import styles from "@/app/careers/careers.module.css";
import { employers, employerSectors, type EmployerSector } from "@/lib/employers";

const allSectors = "All sectors";
const filters = [allSectors, ...employerSectors] as const;
const pageSize = 12;

export function EmployerDirectory() {
  const [sector, setSector] = useState<EmployerSector | typeof allSectors>(allSectors);
  const [query, setQuery] = useState("");
  const [coverage, setCoverage] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const keyword = query.trim().toLowerCase();
  const visible = employers.filter((employer) => {
    const matchesSector = sector === allSectors || employer.sector === sector;
    const matchesCoverage = coverage === "" || (coverage === "connected") === Boolean(employer.board);
    const matchesQuery = `${employer.name} ${employer.description}`.toLowerCase().includes(keyword);
    return matchesSector && matchesCoverage && matchesQuery;
  });

  return (
    <section id="explore-employers" className={styles.section} tabIndex={-1} aria-labelledby="employer-heading">
      <div className={styles.employerHeader}>
        <div>
          <h2 id="employer-heading">Explore employers</h2>
          <p className={styles.sectionIntro}>Browse aerospace organizations. Connected feeds show openings here. Directory entries link to official careers sites.</p>
        </div>
        <div className={styles.sectorFilter} role="group" aria-label="Employer sector">
          {filters.map((filter) => (
            <button key={filter} type="button" aria-pressed={sector === filter} aria-controls="employer-results" onClick={() => {
              setSector(filter);
              setLimit(pageSize);
            }}>
              {filter}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.directoryFilters}>
        <label className={styles.control}>
          <span>Search employers</span>
          <span className={styles.search}>
            <Search aria-hidden="true" size={15} />
            <input type="search" value={query} placeholder="Company or keyword" onChange={(event) => {
              setQuery(event.currentTarget.value);
              setLimit(pageSize);
            }} />
          </span>
        </label>
        <label className={styles.control}>
          <span>Employer coverage</span>
          <span className={styles.select}>
            <select value={coverage} onChange={(event) => {
              setCoverage(event.currentTarget.value);
              setLimit(pageSize);
            }}>
              <option value="">All employers</option>
              <option value="connected">Connected feeds</option>
              <option value="directory">Directory only</option>
            </select>
            <ChevronDown aria-hidden="true" size={14} />
          </span>
        </label>
      </div>
      <p role="status" className={styles.resultBar}>
        {visible.length} {visible.length === 1 ? "employer" : "employers"}
      </p>
      <div id="employer-results">
        {visible.length ? (
          <ul role="list" className={styles.employerList}>
            {visible.slice(0, limit).map(({ key, name, sector: employerSector, description, board, careers }) => (
              <li key={key}>
                <div><h3>{name}</h3><p>{employerSector}</p></div>
                <p>{description}</p>
                <div className={styles.employerAction}>
                  <span>{board ? "Connected feed" : "Directory only"}</span>
                  {board ? (
                    <Link href={{ pathname: "/careers", query: { employer: name }, hash: "find-jobs" }} prefetch={false} className={styles.employerLink} aria-label={`View openings at ${name}`}>
                      View openings <ArrowRight aria-hidden="true" size={14} />
                    </Link>
                  ) : (
                    <a href={careers} className={styles.employerLink} aria-label={`Visit careers site for ${name}`}>
                      Visit careers site <ArrowUpRight aria-hidden="true" size={14} />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : <p className={styles.boardMessage}>No employers match these filters.</p>}
      </div>
      {visible.length > limit && <button type="button" className={styles.more} onClick={() => setLimit(limit + pageSize)}>Show more employers</button>}
    </section>
  );
}
