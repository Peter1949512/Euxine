"use client";

import { useState } from "react";
import { employers, employerSectors } from "./employers";
import type { EmployerSector } from "./employers";
import styles from "@/app/careers/careers.module.css";

const allSectors = "All sectors";
const filters = [allSectors, ...employerSectors] as const;

export function EmployerDirectory() {
  const [sector, setSector] = useState<EmployerSector | typeof allSectors>(allSectors);
  const visible = sector === allSectors ? employers : employers.filter((employer) => employer.sector === sector);

  return (
    <section id="explore-employers" className={styles.section} tabIndex={-1} aria-labelledby="employer-heading">
      <div className={styles.employerHeader}>
        <div>
          <h2 id="employer-heading">Explore employers</h2>
          <p className={styles.sectionIntro}>Browse selected aerospace organizations by sector.</p>
        </div>
        <div className={styles.sectorFilter} role="group" aria-label="Employer sector">
          {filters.map((filter) => (
            <button key={filter} type="button" aria-pressed={sector === filter} aria-controls="employer-results" onClick={() => setSector(filter)}>
              {filter}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="sr-only">
        {visible.length} {visible.length === 1 ? "employer" : "employers"}
      </p>
      <ul id="employer-results" role="list" className={styles.employerList}>
        {visible.map(({ name, sector: employerSector, description }) => (
          <li key={name}>
            <div><h3>{name}</h3><p>{employerSector}</p></div>
            <p>{description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
