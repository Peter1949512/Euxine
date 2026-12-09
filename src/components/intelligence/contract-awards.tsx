"use client";

import { useState } from "react";
import { FeedStatus } from "@/components/portal/feed-status";
import type { AwardAgency, ContractAward, DataEnvelope } from "@/lib/domain";
import { calendarDate, money } from "@/lib/format";

const filters = ["All agencies", "DoD", "NASA"] as const;
type AgencyFilter = (typeof filters)[number];

export function ContractAwards({ dod, nasa }: {
  dod: DataEnvelope<ContractAward[]>;
  nasa: DataEnvelope<ContractAward[]>;
}) {
  const [agencyFilter, setAgencyFilter] = useState<AgencyFilter>("All agencies");
  const feeds: Record<AwardAgency, DataEnvelope<ContractAward[]>> = { DoD: dod, NASA: nasa };
  const agencies: AwardAgency[] = agencyFilter === "All agencies" ? ["DoD", "NASA"] : [agencyFilter];
  const rows = agencies.flatMap((agency) => feeds[agency].data)
    .sort((left, right) => (right.date ?? "").localeCompare(left.date ?? ""));

  return (
    <section className="panel" aria-labelledby="contract-awards-title">
      <div className="panel-heading">
        <div>
          <h2 id="contract-awards-title">Federal contract awards</h2>
          <p>New DoD and NASA awards by base obligation date</p>
        </div>
        <div className="segment" role="group" aria-label="Award agency">
          {filters.map((agency) => (
            <button key={agency} type="button" aria-pressed={agency === agencyFilter} aria-controls="award-results" onClick={() => setAgencyFilter(agency)}>
              {agency}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 px-4 pb-3">
        {agencies.map((agency) => (
          <div key={agency} className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{agency}</span>
            <FeedStatus feed={feeds[agency]} dateOnly />
          </div>
        ))}
      </div>
      <div id="award-results">
        {rows.length > 0 ? (
          <div className="table-scroll max-h-[24rem] focus-visible:outline-offset-[-2px]" tabIndex={0} role="region" aria-label="Federal contract award table">
            <table className="data-table min-w-[43rem]">
              <thead className="sticky top-0 z-10">
                <tr>
                  <th scope="col">Recipient and award</th>
                  <th scope="col">Agency</th>
                  <th scope="col" className="numeric">Award amount</th>
                  <th scope="col">Base obligation date</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((award) => (
                  <tr key={award.id}>
                    <td className="min-w-44">
                      {award.url ? (
                        <a className="font-semibold text-accent" href={award.url} target="_blank" rel="noreferrer" aria-label={`${award.recipient}, award ${award.awardId}`}>
                          {award.recipient}
                        </a>
                      ) : <span className="font-semibold">{award.recipient}</span>}
                      <span className="mt-0.5 block break-all text-xs text-muted">{award.awardId}</span>
                    </td>
                    <td className="whitespace-nowrap">{award.agency}</td>
                    <td className="numeric">{money(award.amountUsd)}</td>
                    <td className="whitespace-nowrap text-muted">
                      {award.date ? <time dateTime={award.date}>{calendarDate(award.date)}</time> : "—"}
                    </td>
                    <td className="min-w-52 text-muted"><p className="line-clamp-2" title={award.description}>{award.description}</p></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="border-t border-border px-4 py-6 text-sm text-muted">No awards in the selected lookback window.</p>}
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-4 py-3 text-sm text-muted">
        <p>Award amounts are reported obligations in USD. DoD reporting can lag.</p>
        <p role="status">{rows.length} {rows.length === 1 ? "award" : "awards"}</p>
      </footer>
    </section>
  );
}
