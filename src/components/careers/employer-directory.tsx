"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { employers, employerSectors } from "./employers";
import type { EmployerSector } from "./employers";

const allSectors = "All sectors";
const filters = [allSectors, ...employerSectors] as const;

export function EmployerDirectory() {
  const [sector, setSector] = useState<EmployerSector | typeof allSectors>(allSectors);
  const visible = sector === allSectors ? employers : employers.filter((employer) => employer.sector === sector);

  return (
    <section id="explore-employers" className="scroll-mt-4" tabIndex={-1} aria-labelledby="employer-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="employer-heading" className="text-xl font-semibold tracking-tight">Explore Employers</h2>
          <p className="mt-1 text-sm text-muted">Browse organizations by sector and see what they work on.</p>
        </div>
        <div className="segment" role="group" aria-label="Employer sector">
          {filters.map((filter) => (
            <button key={filter} type="button" aria-pressed={sector === filter} aria-controls="employer-results" onClick={() => setSector(filter)}>
              {filter}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="mb-2 text-sm text-muted tabular-nums">
        {visible.length} {visible.length === 1 ? "employer" : "employers"}
      </p>
      <ul id="employer-results" role="list" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map(({ name, sector: employerSector, description, website }) => (
          <li key={name} className="panel flex flex-col p-4">
            <p className="text-xs font-medium text-muted">{employerSector}</p>
            <h3 className="mt-1 text-base font-semibold">{name}</h3>
            <p className="mt-1.5 mb-3 text-sm leading-relaxed text-muted">{description}</p>
            <a href={website} aria-label={`Official site for ${name}`} className="mt-auto inline-flex w-fit items-center gap-1 py-1 text-sm font-medium text-accent underline-offset-4 hover:underline">
              Official site <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
