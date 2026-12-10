"use client";

import { useState } from "react";
import { FeedStatus } from "@/components/portal/feed-status";
import type { AwardAgency, ContractAward, DataEnvelope } from "@/lib/domain";
import { calendarDate, money } from "@/lib/format";

const filters = ["All agencies", "DoD", "NASA"] as const;
type AgencyFilter = (typeof filters)[number];

function AwardDescription({ description }: { description: string }) {
  const previewLength = 120;
  if (description.length <= previewLength) return <p>{description}</p>;

  const preview = description.slice(0, previewLength).replace(/\s+\S*$/, "");
  return (
    <details className="group">
      <summary className="cursor-pointer underline-offset-3 hover:text-foreground hover:underline">
        <span className="group-open:hidden">{preview}…</span>
        <span className="hidden font-medium text-accent group-open:inline">Full description</span>
      </summary>
      <p className="mt-2">{description}</p>
    </details>
  );
}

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
          <p>Newest base obligation dates first</p>
        </div>
        <div className="segment" role="group" aria-label="Award agency">
          {filters.map((agency) => (
            <button key={agency} type="button" aria-pressed={agency === agencyFilter} aria-controls="award-results" onClick={() => setAgencyFilter(agency)}>
              {agency}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pb-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {agencies.map((agency) => (
            <div key={agency} className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">{agency}</span>
              <FeedStatus feed={feeds[agency]} dateOnly />
            </div>
          ))}
        </div>
        <p className="text-sm text-muted tabular-nums" role="status">{rows.length} {rows.length === 1 ? "award" : "awards"}</p>
      </div>
      <div id="award-results">
        {rows.length > 0 ? (
          <div className="table-scroll max-h-[24rem]" data-sticky-header tabIndex={0} role="region" aria-label="Federal contract award table">
            <table className="data-table min-w-[43rem]">
              <thead>
                <tr>
                  <th scope="col">Recipient and award</th>
                  <th scope="col">Agency</th>
                  <th scope="col" className="numeric">Award amount (USD)</th>
                  <th scope="col">Base obligation date</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((award) => (
                  <tr key={`${award.agency}-${award.id}`}>
                    <th scope="row" className="min-w-44">
                      {award.url ? (
                        <a className="font-semibold text-accent underline decoration-accent/45 underline-offset-3" href={award.url} target="_blank" rel="noreferrer" aria-label={`${award.recipient}, award ${award.awardId}`}>
                          {award.recipient}
                        </a>
                      ) : <span className="font-semibold">{award.recipient}</span>}
                      <span className="mt-0.5 block wrap-anywhere text-xs font-normal text-muted">{award.awardId}</span>
                    </th>
                    <td className="whitespace-nowrap">{award.agency}</td>
                    <td className="numeric">{money(award.amountUsd)}</td>
                    <td className="whitespace-nowrap text-muted">
                      {award.date ? <time dateTime={award.date}>{calendarDate(award.date)}</time> : "—"}
                    </td>
                    <td className="min-w-52 wrap-anywhere text-muted"><AwardDescription description={award.description} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="border-t border-border px-4 py-6 text-sm text-muted">No awards in the selected lookback window.</p>}
      </div>
      <footer className="border-t border-border px-4 py-3 text-sm text-muted">
        <p>Amounts are aggregate award obligations. DoD reporting can lag agency announcements.</p>
      </footer>
    </section>
  );
}
