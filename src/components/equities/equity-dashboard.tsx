"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FeedStatus } from "@/components/portal/feed-status";
import { HISTORY_RANGES, WATCHLIST, type DataEnvelope, type EquityGroup, type EquityQuote, type HistoryRange, type PriceHistory, type WatchlistSymbol } from "@/lib/domain";
import { calendarDate, marketTime, money, multiple, percent } from "@/lib/format";
import { requestHistory } from "./history-data";
import { PriceComparison } from "./price-comparison";

const groups = ["All equities", "Defense primes", "Commercial space"] as const;
const sorts = ["Watchlist order", "Market cap", "Day change"] as const;
type Sort = (typeof sorts)[number];

function direction(value: number | null) {
  return value === null || value === 0 ? "" : value > 0 ? "up" : "down";
}

function PriceChart({ history, company }: { history: PriceHistory; company: string }) {
  const { points, currency, range } = history;
  const tickCount = Math.min(5, points.length);
  const ticks = Array.from({ length: tickCount }, (_, index) => points[Math.round(index * (points.length - 1) / Math.max(tickCount - 1, 1))].date);
  const monthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <figure aria-label={`${company} ${range} daily close chart in ${currency}`}>
      <figcaption className="sr-only">
        {company} closed at {money(points[0].close, currency)} on {calendarDate(points[0].date)} and
        at {money(points.at(-1)!.close, currency)} on {calendarDate(points.at(-1)!.date)}.
      </figcaption>
      <ResponsiveContainer width="100%" height={260} minWidth={0} initialDimension={{ width: 720, height: 260 }}>
        <AreaChart data={points} margin={{ top: 12, right: 27, bottom: 4, left: 0 }}>
          <defs>
            <linearGradient id="price-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#83d1fa" stopOpacity={0.34} />
              <stop offset="100%" stopColor="#83d1fa" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#293748" strokeDasharray="3 5" />
          <XAxis dataKey="date" axisLine={false} tickLine={false} ticks={ticks} tickMargin={8} tick={{ fill: "#a4b3c5", fontSize: 12 }} tickFormatter={(date: string) => monthDay.format(new Date(date))} />
          <YAxis domain={["auto", "auto"]} axisLine={false} tickLine={false} tickMargin={4} tick={{ fill: "#a4b3c5", fontSize: 12 }} tickFormatter={(value: number) => money(value, currency, true)} width={66} />
          <Tooltip
            labelFormatter={(value) => calendarDate(String(value))}
            formatter={(value) => money(typeof value === "number" ? value : null, currency)}
            contentStyle={{ backgroundColor: "#1b2734", border: "1px solid #415770", borderRadius: 8 }}
            labelStyle={{ color: "#eef3f9" }}
          />
          <Area type="linear" dataKey="close" name="Close" stroke="#8ed8ff" strokeWidth={2} fill="url(#price-fill)" dot={points.length < 2} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  );
}

export function EquityDashboard({ quotes, initialHistory }: {
  quotes: DataEnvelope<EquityQuote[]>;
  initialHistory: DataEnvelope<PriceHistory>;
}) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [symbol, setSymbol] = useState<WatchlistSymbol>(initialHistory.data.symbol);
  const [range, setRange] = useState<HistoryRange>(initialHistory.data.range);
  const [comparing, setComparing] = useState(false);
  const [comparisonSymbols, setComparisonSymbols] = useState<WatchlistSymbol[] | null>(null);
  const [group, setGroup] = useState<EquityGroup | "All equities">("All equities");
  const [sort, setSort] = useState<Sort>(sorts[0]);
  const [revision, setRevision] = useState(0);
  const [resolved, setResolved] = useState<{ key: string; feed: DataEnvelope<PriceHistory> | null }>();
  const key = `${symbol}-${range}`;
  const usesInitial = symbol === initialHistory.data.symbol && range === initialHistory.data.range;
  const history = usesInitial ? initialHistory : resolved?.key === key ? resolved.feed : undefined;

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
        setRevision((value) => value + 1);
      }
    }, 5 * 60_000);
    return () => window.clearInterval(interval);
  }, [router]);

  useEffect(() => {
    if (comparing || usesInitial) return;
    const controller = new AbortController();

    async function load() {
      try {
        const feed = await requestHistory(symbol, range, controller.signal);
        if (!controller.signal.aborted) setResolved({ key, feed });
      } catch {
        if (!controller.signal.aborted) setResolved({ key, feed: null });
      }
    }

    void load();
    return () => controller.abort();
  }, [comparing, key, range, revision, symbol, usesInitial]);

  function showPriceHistory(next: WatchlistSymbol) {
    setSymbol(next);
    setComparing(false);
  }

  const selected = quotes.data.find((quote) => quote.symbol === symbol);
  const firstClose = history?.data.points[0]?.close;
  const lastClose = history?.data.points.at(-1)?.close;
  const periodChange = firstClose && lastClose && history && history.data.points.length > 1
    ? (lastClose / firstClose - 1) * 100
    : null;
  const movers = quotes.data.filter((quote) => quote.changePercent !== null)
    .sort((left, right) => (right.changePercent ?? 0) - (left.changePercent ?? 0));
  const advancing = movers.filter((quote) => (quote.changePercent ?? 0) > 0).length;
  const declining = movers.filter((quote) => (quote.changePercent ?? 0) < 0).length;
  const coverage = quotes.data.filter((quote) => quote.price !== null).length;
  const summary = [
    { label: "Quote coverage", value: `${coverage} / ${quotes.data.length}`, detail: "Watchlist symbols with prices" },
    { label: "Watchlist breadth", value: `${advancing} up · ${declining} down`, detail: `${movers.length} reported session moves` },
    { label: "Top performer", value: movers[0]?.symbol ?? "—", detail: percent(movers[0]?.changePercent ?? null), className: direction(movers[0]?.changePercent ?? null) },
  ];
  const rows = quotes.data.filter((quote) => group === "All equities" || quote.group === group);
  if (sort === "Market cap") rows.sort((left, right) => (right.marketCap ?? -Infinity) - (left.marketCap ?? -Infinity));
  if (sort === "Day change") rows.sort((left, right) => (right.changePercent ?? -Infinity) - (left.changePercent ?? -Infinity));

  return (
    <div className="space-y-5">
      <div className="-mt-3 flex flex-wrap items-center justify-between gap-2">
        <FeedStatus feed={quotes} />
        <button type="button" className="cursor-pointer rounded-md border border-border px-3 py-1 text-sm text-muted hover:text-accent disabled:cursor-wait" disabled={refreshing} onClick={() => startRefresh(() => {
          router.refresh();
          setRevision((value) => value + 1);
        })}>
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>
      <dl className="grid gap-3 sm:grid-cols-3">
        {summary.map(({ label, value, detail, className }) => (
          <div className="panel px-5 py-4" key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
            <dd className={`mt-1 text-sm ${className ?? "text-muted"}`}>{detail}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <section className="panel" aria-labelledby="price-history-title">
          <div className="panel-heading">
            <div>
              <h2 id="price-history-title">{comparing ? "Ticker comparison" : `${selected?.name ?? symbol} price history`}</h2>
              <p>{comparing ? "Daily close returns (%)" : `${symbol} · Daily close · ${history?.data.currency ?? selected?.currency ?? "USD"}`}</p>
            </div>
            <div className="segment" role="group" aria-label="Chart mode">
              <button type="button" aria-pressed={!comparing} onClick={() => setComparing(false)}>Single ticker</button>
              <button type="button" aria-pressed={comparing} onClick={() => {
                setComparisonSymbols((previous) => previous ?? [symbol]);
                setComparing(true);
              }}>Compare tickers</button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!comparing && <label className="select-control">
                <span className="sr-only">Chart symbol</span>
                <select value={symbol} onChange={(event) => {
                  const nextSymbol = WATCHLIST.find((item) => item.symbol === event.target.value)?.symbol;
                  if (nextSymbol) showPriceHistory(nextSymbol);
                }}>
                  {groups.slice(1).map((segment) => (
                    <optgroup key={segment} label={segment}>
                      {WATCHLIST.filter((company) => company.group === segment).map((company) => (
                        <option key={company.symbol} value={company.symbol}>{company.symbol}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown size={15} aria-hidden="true" />
              </label>}
              <div className="segment" role="group" aria-label="Chart range">
                {HISTORY_RANGES.map((item) => <button key={item} type="button" aria-pressed={range === item} onClick={() => setRange(item)}>{item}</button>)}
              </div>
            </div>
          </div>
          {comparing ? (
            <PriceComparison symbols={comparisonSymbols ?? [symbol]} range={range} revision={revision}
              initialHistory={initialHistory} onChange={setComparisonSymbols} />
          ) : (
            <>
              {history && lastClose !== undefined && (
                <dl className="flex flex-wrap items-baseline gap-x-5 gap-y-1 px-4 text-sm tabular-nums">
                  <div className="flex items-baseline gap-2">
                    <dt className="text-muted">Latest close</dt>
                    <dd className="text-xl font-semibold">{money(lastClose, history.data.currency)}</dd>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <dt className="text-muted">{range} change</dt>
                    <dd className={`font-semibold ${direction(periodChange)}`}>{percent(periodChange)}</dd>
                  </div>
                </dl>
              )}
              <div className="min-h-[260px]" aria-busy={history === undefined}>
                {history?.data.points.length ? <PriceChart history={history.data} company={selected?.name ?? symbol} /> : (
                  <p role="status" className="grid h-[260px] place-items-center px-5 text-center text-muted">
                    {history === undefined ? "Loading price history…" : "Price history is unavailable for this selection."}
                  </p>
                )}
              </div>
              {history && <div className="border-t border-border px-4 py-3"><FeedStatus feed={history} dateOnly /></div>}
            </>
          )}
        </section>
        <section className="panel" aria-labelledby="movers-title">
          <div className="panel-heading"><div><h2 id="movers-title">Session moves</h2><p>Largest percentage moves</p></div></div>
          {movers.length === 0 && <p className="px-4 pb-4 text-sm text-muted">Session changes are unavailable.</p>}
          <ul>
            {[...movers].sort((left, right) => Math.abs(right.changePercent ?? 0) - Math.abs(left.changePercent ?? 0)).slice(0, 5).map((quote) => (
              <li key={quote.symbol} className="border-t border-border">
                <button type="button" className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-sm hover:bg-surface-raised aria-pressed:bg-surface-raised" onClick={() => showPriceHistory(quote.symbol)} aria-pressed={!comparing && symbol === quote.symbol} aria-label={`Show ${quote.symbol} price history, ${percent(quote.changePercent)} session move`}>
                  <span className="font-semibold">{quote.symbol}</span>
                  <span className={`tabular-nums ${direction(quote.changePercent)}`}>{percent(quote.changePercent)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="panel" aria-labelledby="watchlist-title">
        <div className="panel-heading">
          <div>
            <h2 id="watchlist-title">Aerospace watchlist</h2>
            <p aria-live="polite">{rows.length} {rows.length === 1 ? "symbol" : "symbols"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="segment" role="group" aria-label="Watchlist segment">
              {groups.map((item) => <button key={item} type="button" aria-pressed={group === item} onClick={() => setGroup(item)}>{item}</button>)}
            </div>
            <label className="select-control">
              <span className="sr-only">Sort watchlist</span>
              <select value={sort} onChange={(event) => setSort(sorts.find((item) => item === event.target.value) ?? sorts[0])}>
                {sorts.map((item) => <option key={item}>{item}</option>)}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
          </div>
        </div>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Aerospace watchlist table">
          <table className="data-table">
            <thead><tr>
              <th scope="col">Symbol</th><th scope="col">Company</th><th scope="col" className="numeric">Session price</th>
              <th scope="col" className="numeric" aria-sort={sort === "Day change" ? "descending" : undefined}>Day change</th>
              <th scope="col" className="numeric" aria-sort={sort === "Market cap" ? "descending" : undefined}>Market cap</th>
              <th scope="col" className="numeric">P/E (TTM)</th><th scope="col" className="numeric">EV/EBITDA</th><th scope="col">Quote time (ET)</th>
            </tr></thead>
            <tbody>
              {rows.map((quote) => (
                <tr key={quote.symbol} data-selected={!comparing && quote.symbol === symbol}>
                  <td><button type="button" className="table-symbol" aria-pressed={!comparing && quote.symbol === symbol} aria-label={`Show ${quote.symbol} price history`} onClick={() => showPriceHistory(quote.symbol)}>{quote.symbol}</button></td>
                  <td className="whitespace-nowrap text-muted">{quote.name}</td>
                  <td className="numeric">{money(quote.price, quote.currency)}</td>
                  <td className={`numeric ${direction(quote.changePercent)}`}>{percent(quote.changePercent)}</td>
                  <td className="numeric">{money(quote.marketCap, quote.currency, true)}</td>
                  <td className="numeric">{multiple(quote.pe)}</td>
                  <td className="numeric">{multiple(quote.evToEbitda)}</td>
                  <td className="whitespace-nowrap text-muted">{marketTime(quote.asOf)}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={8} className="text-muted">No quotes are available for this segment.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="border-t border-border px-4 py-3 text-sm text-muted">Quotes may be delayed or reflect the last session close. An em dash indicates an unavailable metric.</p>
      </section>
    </div>
  );
}
