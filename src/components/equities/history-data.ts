import type { DataEnvelope, HistoryRange, PriceHistory, WatchlistSymbol } from "@/lib/domain";

export type HistoryFeed = DataEnvelope<PriceHistory>;

export async function requestHistory(symbol: WatchlistSymbol, range: HistoryRange, signal: AbortSignal): Promise<HistoryFeed> {
  const response = await fetch(`/api/history?symbol=${symbol}&range=${range}`, { signal });
  if (!response.ok) throw new Error("Chart request failed");
  const feed: HistoryFeed = await response.json();
  if (feed.data.symbol !== symbol || feed.data.range !== range) throw new Error("Chart response did not match the selection");
  return feed;
}

const sessionDate = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "America/New_York",
});

export function alignComparison(feeds: HistoryFeed[]) {
  const histories = feeds.map((feed) => {
    const closes = new Map<string, number>();
    for (const { date, close } of feed.data.points) {
      const instant = Date.parse(date);
      if (Number.isFinite(instant) && Number.isFinite(close) && close > 0) {
        closes.set(sessionDate.format(instant), close);
      }
    }
    return { symbol: feed.data.symbol, status: feed.status, closes };
  });

  const usable = histories.filter(({ closes }) => closes.size >= 2);
  const available = usable.filter(({ status }) => status !== "sample");
  const comparable = available.length ? available : usable;
  const symbols = comparable.map(({ symbol }) => symbol);
  const usableSymbols = new Set(usable.map(({ symbol }) => symbol));
  const excludedSamples = available.length > 0 && available.length < usable.length;
  const common = Array.from(comparable[0]?.closes.keys() ?? [])
    .filter((session) => comparable.every(({ closes }) => closes.has(session)))
    .sort();
  const baseline = common[0];
  const end = common.at(-1);
  const returns = new Map<WatchlistSymbol, number>();
  if (!baseline || !end || baseline === end) {
    return { baseline: null, end: null, rows: [], returns, excludedSamples, incomplete: false, gapCount: 0, symbols, usableSymbols };
  }

  const allSessions = new Set(comparable.flatMap(({ closes }) => Array.from(closes.keys())));
  const sessions = Array.from(allSessions).filter((date) => date >= baseline && date <= end).sort();
  let gapCount = 0;
  const rows = sessions.map((session) => {
    const values: Partial<Record<WatchlistSymbol, number | null>> = {};
    let hasGap = false;
    for (const { symbol, closes } of comparable) {
      const close = closes.get(session);
      const first = closes.get(baseline)!;
      const change = close === undefined ? null : (close / first - 1) * 100;
      values[symbol] = change;
      if (change === null) hasGap = true;
      if (session === end && change !== null) returns.set(symbol, change);
    }
    if (hasGap) gapCount += 1;
    return { date: Date.parse(session), ...values };
  });

  return {
    baseline, end, rows, returns, excludedSamples, gapCount, symbols, usableSymbols,
    incomplete: allSessions.size > sessions.length,
  };
}
