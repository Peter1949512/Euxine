import type { DataEnvelope } from "@/lib/domain";
import { calendarDate, marketTime } from "@/lib/format";

const labels = { fresh: "Source data", stale: "Cached data", sample: "Sample data" } as const;

export function FeedStatus({ feed, dateOnly = false }: { feed: DataEnvelope<unknown>; dateOnly?: boolean }) {
  const time = dateOnly ? calendarDate : marketTime;

  return (
    <div className="feed-status">
      <span className="feed-tag" data-status={feed.status}>{labels[feed.status]}</span>
      {feed.status === "sample" ? (
        <span>{feed.source.name} unavailable</span>
      ) : (
        <>
          <a href={feed.source.url} target="_blank" rel="noreferrer">{feed.source.name}</a>
          {feed.asOf && <span>As of <time dateTime={feed.asOf}>{time(feed.asOf)}</time></span>}
          {!feed.asOf && feed.fetchedAt && <span>Retrieved <time dateTime={feed.fetchedAt}>{marketTime(feed.fetchedAt)}</time></span>}
        </>
      )}
    </div>
  );
}
