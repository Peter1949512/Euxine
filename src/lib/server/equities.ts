import "server-only";

import YahooFinance from "yahoo-finance2";

import { WATCHLIST } from "@/lib/domain";
import type {
  DataEnvelope,
  EquityQuote,
  HistoryRange,
  PriceHistory,
  PricePoint,
  WatchlistSymbol,
} from "@/lib/domain";

import { cachedFeed, withTimeout } from "./cache";

const source = { name: "Yahoo Finance", url: "https://finance.yahoo.com/" };
const yahoo = new YahooFinance({
  queue: { concurrency: 4 },
  fetchOptions: { cache: "no-store" },
  versionCheck: false,
});

const FIVE_MINUTES = 5 * 60_000;
const FOUR_HOURS = 4 * 60 * 60_000;
const ONE_DAY = 24 * 60 * 60_000;
const rangeMonths: Record<HistoryRange, number> = { "1M": 1, "3M": 3, "6M": 6, "1Y": 12 };

const sampleSession = "2025-01-31T21:00:00.000Z";
const sampleMetrics: Record<WatchlistSymbol, Pick<EquityQuote, "price" | "marketCap" | "pe" | "evToEbitda"> & { price: number }> = {
  LMT: { price: 481.32, marketCap: 113.5e9, pe: 17.8, evToEbitda: 13.5 },
  NOC: { price: 467.48, marketCap: 67.4e9, pe: 16.9, evToEbitda: 14.2 },
  RTX: { price: 124.2, marketCap: 165.1e9, pe: 30.9, evToEbitda: 17.1 },
  GD: { price: 263.57, marketCap: 72.1e9, pe: 19.1, evToEbitda: 14.0 },
  BA: { price: 176.88, marketCap: 132.4e9, pe: null, evToEbitda: null },
  RKLB: { price: 25.63, marketCap: 12.3e9, pe: null, evToEbitda: null },
  ASTS: { price: 23.71, marketCap: 6.7e9, pe: null, evToEbitda: null },
  LUNR: { price: 18.09, marketCap: 2.4e9, pe: null, evToEbitda: null },
  PL: { price: 5.11, marketCap: 1.5e9, pe: null, evToEbitda: null },
  BKSY: { price: 11.77, marketCap: 351e6, pe: null, evToEbitda: null },
  SPIR: { price: 10.98, marketCap: 268e6, pe: null, evToEbitda: null },
};

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function positiveNumber(value: unknown): number | null {
  const number = finiteNumber(value);
  return number !== null && number > 0 ? number : null;
}

function timestamp(value: unknown): string | null {
  return value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString() : null;
}

function lookbackStart(end: Date, months: number): Date {
  const year = end.getUTCFullYear();
  const month = end.getUTCMonth() - months;
  const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(end.getUTCDate(), lastDayOfMonth)));
}

function sampleClose(symbol: WatchlistSymbol, tradingDaysAgo: number): number {
  const base = sampleMetrics[symbol].price;
  const phase = WATCHLIST.findIndex((company) => company.symbol === symbol) * 1.35;
  const movement = 0.05 * (Math.sin(tradingDaysAgo * 0.27 + phase) - Math.sin(phase));
  const trend = Math.cos(phase) * tradingDaysAgo * 0.0007;
  return Math.round(base * (1 + movement + trend) * 100) / 100;
}

function sampleEquities(): { data: EquityQuote[]; asOf: null } {
  const data = WATCHLIST.map((company) => {
    const previousClose = sampleClose(company.symbol, 1);
    const metrics = sampleMetrics[company.symbol];

    return {
      ...company,
      ...metrics,
      currency: "USD",
      changePercent: ((metrics.price - previousClose) / previousClose) * 100,
      asOf: null,
    };
  });
  return { data, asOf: null };
}

function sampleHistory(symbol: WatchlistSymbol, range: HistoryRange): { data: PriceHistory; asOf: null } {
  const end = new Date(sampleSession);
  const start = lookbackStart(end, rangeMonths[range]);
  const points: PricePoint[] = [];

  for (let instant = end.getTime(); instant >= start.getTime(); instant -= ONE_DAY) {
    const date = new Date(instant);
    if (date.getUTCDay() === 0 || date.getUTCDay() === 6) continue;
    points.push({ date: date.toISOString(), close: sampleClose(symbol, points.length) });
  }

  return { data: { symbol, range, currency: "USD", points: points.reverse() }, asOf: null };
}

async function getEvToEbitda(symbol: WatchlistSymbol): Promise<number | null> {
  const result = await cachedFeed<number | null>(
    `yahoo:valuation:${symbol}`,
    FOUR_HOURS,
    source,
    async () => {
      const valuation = await withTimeout(yahoo.quoteSummary(symbol, {
        modules: ["defaultKeyStatistics", "financialData"],
      }, {
        fetchOptions: { signal: AbortSignal.timeout(7_500) },
      }));
      if (!valuation.defaultKeyStatistics && !valuation.financialData) {
        throw new Error("Valuation response was empty");
      }

      const ebitda = finiteNumber(valuation.financialData?.ebitda);
      const ratio = finiteNumber(valuation.defaultKeyStatistics?.enterpriseToEbitda);
      return { data: ebitda !== null && ebitda <= 0 ? null : ratio, asOf: null };
    },
    () => ({ data: null, asOf: null }),
  );
  return result.data;
}

export async function getEquities(): Promise<DataEnvelope<EquityQuote[]>> {
  return cachedFeed<EquityQuote[]>("yahoo:quotes", FIVE_MINUTES, source, async () => {
    const quotes = await withTimeout(yahoo.quote(WATCHLIST.map(({ symbol }) => symbol), {}, {
      fetchOptions: { signal: AbortSignal.timeout(7_500) },
    }));
    const bySymbol = new Map(quotes.map((quote) => [quote.symbol, quote]));
    const normalized = WATCHLIST.map((company) => {
      const quote = bySymbol.get(company.symbol);
      const price = positiveNumber(quote?.regularMarketPrice);
      return {
        ...company,
        currency: quote?.currency || "USD",
        price,
        changePercent: finiteNumber(quote?.regularMarketChangePercent),
        marketCap: positiveNumber(quote?.marketCap),
        pe: positiveNumber(quote?.trailingPE),
        asOf: price === null ? null : timestamp(quote?.regularMarketTime),
      };
    });

    if (normalized.every(({ price }) => price === null)) {
      throw new Error("Quote response contained no usable prices");
    }

    const data = await Promise.all(normalized.map(async (quote) => ({
      ...quote,
      evToEbitda: quote.price === null ? null : await getEvToEbitda(quote.symbol),
    })));
    const timestamps = data.flatMap(({ asOf }) => asOf ? [asOf] : []);
    return { data, asOf: timestamps.sort().at(-1) ?? null };
  }, sampleEquities);
}

export async function getHistory(symbol: WatchlistSymbol, range: HistoryRange): Promise<DataEnvelope<PriceHistory>> {
  return cachedFeed<PriceHistory>(`yahoo:history:${symbol}:${range}:1d`, FIVE_MINUTES, source, async () => {
    const now = new Date();
    const history = await withTimeout(yahoo.chart(symbol, {
      period1: lookbackStart(now, rangeMonths[range]),
      period2: now,
      interval: "1d",
      includePrePost: false,
    }, {
      fetchOptions: { signal: AbortSignal.timeout(7_500) },
    }));

    const byDate = new Map<string, number>();
    for (const row of history.quotes) {
      const date = timestamp(row.date);
      const close = positiveNumber(row.close);
      if (date && close !== null) byDate.set(date, close);
    }

    const points = Array.from(byDate, ([date, close]) => ({ date, close }))
      .sort((a, b) => a.date.localeCompare(b.date));
    const latest = points.at(-1);
    if (!latest) throw new Error("History response contained no usable daily closes");

    return { data: { symbol, range, currency: history.meta.currency, points }, asOf: latest.date };
  }, () => sampleHistory(symbol, range));
}
