"use client";

import { Search } from "lucide-react";
import { useRef, useState } from "react";
import { FeedStatus } from "@/components/portal/feed-status";
import type { DataEnvelope, OrbitalLaunch } from "@/lib/domain";
import { calendarDate, marketTime } from "@/lib/format";

const monthAndYear = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", year: "numeric" });
const easternHour = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", timeZoneName: "short",
});

function plannedTime(net: string, precision: string | null) {
  const date = new Date(net);
  switch (precision?.toLowerCase()) {
    case "second":
    case "minute": return marketTime(net);
    case "hour": return easternHour.format(date);
    case "month": return monthAndYear.format(date);
    case "quarter": return `Q${Math.floor(date.getUTCMonth() / 3) + 1} ${date.getUTCFullYear()}`;
    case "year": return String(date.getUTCFullYear());
    default: return calendarDate(net);
  }
}

export function LaunchManifest({ feed }: { feed: DataEnvelope<OrbitalLaunch[]> }) {
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const query = search.trim().toLowerCase();
  const launches = feed.data.filter((launch) => (
    [launch.name, launch.provider, launch.vehicle, launch.pad, launch.status].some((field) => field.toLowerCase().includes(query))
  ));

  return (
    <section className="panel" aria-labelledby="launch-manifest-title">
      <div className="panel-heading">
        <div>
          <h2 id="launch-manifest-title">Upcoming orbital launches</h2>
          <p>Mission manifest ordered by planned launch date</p>
        </div>
        <label className="relative w-full sm:w-auto">
          <span className="sr-only">Search launches by mission, provider, vehicle, pad, or status</span>
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            ref={searchInput}
            type="search"
            className="min-h-10 w-full rounded-md border border-border bg-sidebar py-2 pr-3 pl-9 text-sm placeholder:text-muted sm:w-68"
            placeholder="Search launches"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-controls="launch-results"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pb-3">
        <FeedStatus feed={feed} />
        <p className="text-sm text-muted tabular-nums" role="status">
          {query ? `${launches.length} of ${feed.data.length} launches` : `${launches.length} ${launches.length === 1 ? "launch" : "launches"}`}
        </p>
      </div>
      <div id="launch-results">
        {launches.length > 0 ? (
          <div className="table-scroll max-h-[24rem]" data-sticky-header tabIndex={0} role="region" aria-label="Upcoming orbital launch table">
            <table className="data-table min-w-[40rem]">
              <thead>
                <tr>
                  <th scope="col">Mission</th>
                  <th scope="col">Planned launch</th>
                  <th scope="col">Status</th>
                  <th scope="col">Provider and pad</th>
                </tr>
              </thead>
              <tbody>
                {launches.map((launch) => (
                  <tr key={launch.id}>
                    <th scope="row" className="min-w-52 wrap-anywhere">
                      {launch.url ? <a className="font-semibold text-accent underline decoration-accent/45 underline-offset-3" href={launch.url} target="_blank" rel="noreferrer">{launch.name}</a> : <span className="font-semibold">{launch.name}</span>}
                      {!launch.name.includes(launch.vehicle) && <span className="mt-0.5 block text-xs font-normal text-muted">{launch.vehicle}</span>}
                    </th>
                    <td className="whitespace-nowrap">
                      {launch.net ? <time dateTime={launch.net}>{plannedTime(launch.net, launch.precision)}</time> : "Date pending"}
                      {launch.precision && <span className="mt-0.5 block text-xs text-muted">{launch.precision} precision</span>}
                    </td>
                    <td className="whitespace-nowrap"><span className="rounded-md border border-border bg-sidebar px-2 py-1 text-xs">{launch.status}</span></td>
                    <td className="min-w-40 wrap-anywhere">
                      <span>{launch.provider}</span>
                      <span className="mt-0.5 block text-xs text-muted">{launch.pad}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-4 py-5 text-sm">
            <p className="text-muted">{query ? "No launches match this search." : "No upcoming launches are listed."}</p>
            {query && (
              <button type="button" className="cursor-pointer py-1 font-semibold text-accent underline-offset-3 hover:underline" onClick={() => {
                setSearch("");
                searchInput.current?.focus();
              }}>
                Clear search
              </button>
            )}
          </div>
        )}
      </div>
      <footer className="border-t border-border px-4 py-3 text-sm text-muted">
        <p>Launch estimates may change. Times are shown in Eastern Time.</p>
      </footer>
    </section>
  );
}
