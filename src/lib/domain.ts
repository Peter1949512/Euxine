export type DataStatus = "fresh" | "stale" | "sample";

export interface Source {
  name: string;
  url: string;
}

export interface DataEnvelope<T> {
  data: T;
  status: DataStatus;
  source: Source;
  asOf: string | null;
  fetchedAt: string | null;
}

export const WATCHLIST = [
  { symbol: "LMT", name: "Lockheed Martin", group: "Defense primes" },
  { symbol: "NOC", name: "Northrop Grumman", group: "Defense primes" },
  { symbol: "RTX", name: "RTX Corporation", group: "Defense primes" },
  { symbol: "GD", name: "General Dynamics", group: "Defense primes" },
  { symbol: "BA", name: "Boeing", group: "Defense primes" },
  { symbol: "RKLB", name: "Rocket Lab", group: "Commercial space" },
  { symbol: "ASTS", name: "AST SpaceMobile", group: "Commercial space" },
  { symbol: "LUNR", name: "Intuitive Machines", group: "Commercial space" },
  { symbol: "PL", name: "Planet Labs", group: "Commercial space" },
  { symbol: "BKSY", name: "BlackSky", group: "Commercial space" },
  { symbol: "SPIR", name: "Spire Global", group: "Commercial space" },
] as const;

export type WatchlistSymbol = (typeof WATCHLIST)[number]["symbol"];
export type EquityGroup = (typeof WATCHLIST)[number]["group"];

export interface EquityQuote {
  symbol: WatchlistSymbol;
  name: string;
  group: EquityGroup;
  currency: string;
  price: number | null;
  changePercent: number | null;
  marketCap: number | null;
  pe: number | null;
  evToEbitda: number | null;
  asOf: string | null;
}

export const HISTORY_RANGES = ["1M", "3M", "6M", "1Y"] as const;
export type HistoryRange = (typeof HISTORY_RANGES)[number];

export interface PricePoint {
  date: string;
  close: number;
}

export interface PriceHistory {
  symbol: WatchlistSymbol;
  range: HistoryRange;
  currency: string;
  points: PricePoint[];
}

export type AwardAgency = "DoD" | "NASA";

export interface ContractAward {
  id: string;
  awardId: string;
  recipient: string;
  agency: AwardAgency;
  amountUsd: number | null;
  date: string | null;
  description: string;
  url: string | null;
}

export interface OrbitalLaunch {
  id: string;
  name: string;
  provider: string;
  vehicle: string;
  pad: string;
  status: string;
  net: string | null;
  precision: string | null;
  url: string | null;
}

export const BRIEFING_CATEGORIES = ["Daily note", "Earnings", "M&A and funding"] as const;
export type BriefingCategory = (typeof BRIEFING_CATEGORIES)[number];

export interface BriefingNote {
  slug: string;
  date: string;
  category: BriefingCategory;
  title: string;
  summary: string;
  sample: boolean;
  sources: Source[];
  body: string;
}
