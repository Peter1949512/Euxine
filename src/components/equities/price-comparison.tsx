"use client";

import { ChevronDown, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FeedStatus } from "@/components/portal/feed-status";
import { WATCHLIST, type HistoryRange, type WatchlistSymbol } from "@/lib/domain";
import { calendarDate, percent } from "@/lib/format";
import { alignComparison, requestHistory, type HistoryFeed } from "./history-data";

const seriesStyles = [
  { color: "#8ed8ff", dash: "" }, { color: "#f2c682", dash: "6 3" },
  { color: "#77ddb3", dash: "2 3" }, { color: "#ff979e", dash: "8 3 2 3" },
  { color: "#c1b1ff", dash: "4 3" }, { color: "#ffad80", dash: "10 4" },
  { color: "#eff18c", dash: "2 2 6 2" }, { color: "#efaceb", dash: "3 5" },
  { color: "#a7c8fc", dash: "10 3 4 3" }, { color: "#a5deb1", dash: "1 3" },
  { color: "#edc6a7", dash: "4 2 1 2" },
];
const symbolsAndStyles = new Map(WATCHLIST.map(({ symbol }, index) => [symbol, seriesStyles[index]]));
const monthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

type HistoryResult = { symbol: WatchlistSymbol; range: HistoryRange; revision: number; feed: HistoryFeed | null };

function HistoryRequest({ symbol, range, revision, onResult }: Omit<HistoryResult, "feed"> & {
  onResult: (result: HistoryResult) => void;
}) {
  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      const feed = await requestHistory(symbol, range, controller.signal).catch(() => null);
      if (!controller.signal.aborted) onResult({ symbol, range, revision, feed });
    }

    void load();
    return () => controller.abort();
  }, [symbol, range, revision, onResult]);
  return null;
}

function ComparisonPlot({ model, range }: { model: ReturnType<typeof alignComparison>; range: HistoryRange }) {
  const { rows, symbols, baseline, end } = model;
  const tickCount = Math.min(4, rows.length);
  const ticks = Array.from({ length: tickCount }, (_, index) => rows[Math.round(index * (rows.length - 1) / (tickCount - 1))].date);

  return (
    <figure aria-label="Ticker comparison daily-close returns">
      <figcaption className="px-4 pt-3 text-sm text-muted">
        <span className="font-semibold text-foreground">{range} price return</span>
        {" · "}<time dateTime={baseline ?? undefined}>{calendarDate(baseline)}</time> to <time dateTime={end ?? undefined}>{calendarDate(end)}</time>
        {" · "}0% at the first shared trading session
      </figcaption>
      <ResponsiveContainer width="100%" height={270} minWidth={0} initialDimension={{ width: 720, height: 270 }}>
        <LineChart data={rows} margin={{ top: 14, right: 23, bottom: 4, left: 0 }} accessibilityLayer>
          <CartesianGrid vertical={false} stroke="#293748" strokeDasharray="3 5" />
          <XAxis type="number" dataKey="date" scale="time" domain={["dataMin", "dataMax"]} ticks={ticks}
            axisLine={false} tickLine={false} tickMargin={8} tick={{ fill: "#a4b3c5", fontSize: 12 }}
            tickFormatter={(date: number) => monthDay.format(date)} />
          <YAxis tickFormatter={percent} axisLine={false} tickLine={false} tickMargin={4}
            tick={{ fill: "#a4b3c5", fontSize: 12 }} width={70} />
          <ReferenceLine y={0} stroke="#61778e" strokeDasharray="3 5" />
          <Tooltip filterNull={false} isAnimationActive={false}
            labelFormatter={(date) => typeof date === "number" ? calendarDate(new Date(date).toISOString()) : String(date)}
            formatter={(value) => typeof value === "number" ? percent(value) : "No close"}
            contentStyle={{ backgroundColor: "#1b2734", border: "1px solid #415770", borderRadius: 8 }}
            labelStyle={{ color: "#eef3f9" }} />
          {symbols.map((symbol) => {
            const style = symbolsAndStyles.get(symbol)!;
            return <Line key={symbol} type="linear" dataKey={symbol} name={symbol} stroke={style.color} strokeWidth={2}
              strokeDasharray={style.dash || undefined} connectNulls={false}
              dot={model.gapCount > 0 || rows.length < 5 ? { r: 1.5, strokeWidth: 0, fill: style.color } : false}
              isAnimationActive={false} />;
          })}
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}

export function PriceComparison({ symbols, range, revision, initialHistory, onChange }: {
  symbols: WatchlistSymbol[];
  range: HistoryRange;
  revision: number;
  initialHistory: HistoryFeed;
  onChange: (symbols: WatchlistSymbol[]) => void;
}) {
  const addControl = useRef<HTMLSelectElement>(null);
  const [results, setResults] = useState<Partial<Record<WatchlistSymbol, HistoryResult>>>({});
  const saveResult = useCallback((result: HistoryResult) => {
    setResults((previous) => ({ ...previous, [result.symbol]: result }));
  }, []);

  const options = WATCHLIST.filter(({ symbol }) => !symbols.includes(symbol));
  const selections = symbols.map((symbol) => {
    const initial = symbol === initialHistory.data.symbol && range === initialHistory.data.range;
    const result = results[symbol];
    const feed = initial ? initialHistory : result?.range === range && result.revision === revision ? result.feed : undefined;
    return { symbol, initial, feed };
  });
  const model = alignComparison(selections.flatMap(({ feed }) => feed ? [feed] : []));
  const pending = selections.some(({ feed }) => feed === undefined);
  const sampleChart = model.symbols.length > 0 && !selections.some(({ symbol, feed }) => model.symbols.includes(symbol) && feed?.status !== "sample");

  return (
    <div className="border-t border-border">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <label className="select-control max-w-full">
          <span className="sr-only">Add ticker</span>
          <select ref={addControl} className="min-w-0 max-w-full" value="" aria-disabled={options.length === 0}
            onChange={(event) => {
              const next = options.find(({ symbol }) => symbol === event.target.value);
              if (next) onChange([...symbols, next.symbol]);
            }}>
            <option value="" disabled>{options.length ? "Add ticker" : "All tickers added"}</option>
            {options.map(({ symbol, name }) => <option key={symbol} value={symbol}>{symbol} · {name}</option>)}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
        {sampleChart && <span className="feed-tag text-xs" data-status="sample">Illustrative returns</span>}
      </div>

      {selections.map(({ symbol, initial }) => !initial && (
        <HistoryRequest key={symbol} symbol={symbol} range={range} revision={revision} onResult={saveResult} />
      ))}
      {model.baseline && <ComparisonPlot model={model} range={range} />}
      <div aria-live="polite" className="space-y-1 px-4 pb-3 text-sm text-muted">
        {pending && <p>Loading daily closes…</p>}
        {symbols.length < 2 && <p>Add {symbols.length === 0 ? "two tickers" : "another ticker"} to compare returns.</p>}
        {!pending && symbols.length > 0 && !model.baseline && (
          <p>{model.symbols.length > 1 ? "Selected histories share fewer than two trading sessions. Remove a ticker or choose a longer range." : "No series has two usable daily closes for this range."}</p>
        )}
        {model.excludedSamples && <p>Sample histories are omitted while source-backed returns are available.</p>}
        {model.incomplete && <p>Coverage differs by ticker. The chart and period returns use the shared start and end dates.</p>}
        {model.gapCount > 0 && <p>Gaps mark sessions without a reported close for a plotted ticker.</p>}
      </div>

      {selections.length > 0 && <ul aria-label="Comparison tickers and period returns" className="grid gap-px border-t border-border bg-border sm:grid-cols-2">
        {selections.map(({ symbol, feed }) => {
          const value = model.returns.get(symbol);
          const style = symbolsAndStyles.get(symbol)!;
          const status = feed === undefined ? "Loading…" : !feed || !model.usableSymbols.has(symbol) ? "History unavailable"
            : !model.symbols.includes(symbol) ? "Sample omitted" : "No shared period";
          return (
            <li key={symbol} className="min-w-0 space-y-1 bg-surface px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm tabular-nums">
                <span className="mr-auto inline-flex items-center gap-2 font-semibold">
                  {value !== undefined && (
                    <svg aria-hidden="true" width="30" height="6" viewBox="0 0 30 6" focusable="false">
                      <line x1="0" y1="3" x2="30" y2="3" stroke={style.color} strokeWidth="2" strokeDasharray={style.dash || undefined} />
                    </svg>
                  )}
                  {symbol}
                </span>
                {value !== undefined ? <strong className={value > 0 ? "up" : value < 0 ? "down" : ""}>{percent(value)}</strong> : <span className="text-muted">{status}</span>}
                <button type="button" className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface-raised hover:text-foreground"
                  aria-label={`Remove ${symbol}`} onClick={() => {
                    onChange(symbols.filter((item) => item !== symbol));
                    addControl.current?.focus();
                  }}>
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              {feed && <FeedStatus feed={feed} dateOnly />}
            </li>
          );
        })}
      </ul>}
    </div>
  );
}
