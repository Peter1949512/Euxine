import type { AwardAgency, ContractAward, DataEnvelope, OrbitalLaunch } from "@/lib/domain";

import { cachedFeed, fetchJson } from "./cache";

const AWARD_SEARCH = "https://api.usaspending.gov/api/v2/search/spending_by_award/";
const LAUNCH_BASE = "https://ll.thespacedevs.com/2.3.0/launches/";
const LAUNCH_UPCOMING = `${LAUNCH_BASE}upcoming/?limit=20&include_suborbital=false&hide_recent_previous=true&ordering=net`;
const AWARD_SOURCE = { name: "USAspending.gov", url: "https://www.usaspending.gov/" };
const LAUNCH_SOURCE = { name: "Launch Library 2", url: LAUNCH_UPCOMING };
const DAY_MS = 86_400_000;
const AWARD_TTL = 60 * 60 * 1_000;
const LAUNCH_TTL = 15 * 60 * 1_000;

const AGENCIES = {
  DoD: { name: "Department of Defense", days: 180 },
  NASA: { name: "National Aeronautics and Space Administration", days: 90 },
} satisfies Record<AwardAgency, { name: string; days: number }>;

const AWARD_FIELDS = [
  "Award ID",
  "generated_internal_id",
  "Recipient Name",
  "Award Amount",
  "Base Obligation Date",
  "Last Modified Date",
  "Awarding Agency",
  "Description",
];

function record(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function cleanText(value: unknown): string | null {
  return typeof value === "string" ? value.trim() || null : null;
}

function responseRows(payload: unknown): unknown[] {
  const rows = record(payload)?.results;
  if (!Array.isArray(rows)) throw new Error("Feed response is missing results.");
  return rows;
}

function dateOnly(value: unknown): string | null {
  const date = cleanText(value);
  return date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
}

function timestamp(value: unknown): string | null {
  const instant = cleanText(value);
  if (!instant) return null;
  const milliseconds = Date.parse(instant);
  return Number.isFinite(milliseconds) ? new Date(milliseconds).toISOString() : null;
}

function amountUsd(value: unknown): number | null {
  const amount = typeof value === "number" ? value : Number(cleanText(value) ?? NaN);
  return Number.isFinite(amount) ? amount : null;
}

function relativeUtcDate(days: number, from = Date.now()): string {
  return new Date(from + days * DAY_MS).toISOString().slice(0, 10);
}

async function loadAwards(agency: AwardAgency) {
  const { name, days } = AGENCIES[agency];
  const now = Date.now();
  const payload = await fetchJson(AWARD_SEARCH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filters: {
        agencies: [{ type: "awarding", tier: "toptier", name }],
        award_type_codes: ["A", "B", "C", "D"],
        time_period: [
          { start_date: relativeUtcDate(-days, now), end_date: relativeUtcDate(0, now), date_type: "new_awards_only" },
        ],
      },
      fields: AWARD_FIELDS,
      page: 1,
      limit: 20,
      sort: "Base Obligation Date",
      order: "desc",
    }),
  });

  const rows = responseRows(payload);
  const data: ContractAward[] = [];
  let asOf: string | null = null;

  for (const value of rows) {
    const row = record(value);
    if (!row) continue;
    const id = cleanText(row.generated_internal_id);
    const awardId = cleanText(row["Award ID"]);
    const recipient = cleanText(row["Recipient Name"]);
    if (!id || !awardId || !recipient) continue;
    const modified = dateOnly(row["Last Modified Date"]);
    if (modified && (!asOf || modified > asOf)) asOf = modified;

    data.push({
      id,
      awardId,
      recipient,
      agency,
      amountUsd: amountUsd(row["Award Amount"]),
      date: dateOnly(row["Base Obligation Date"]),
      description: cleanText(row.Description) ?? "Description unavailable",
      url: `https://www.usaspending.gov/award/${encodeURIComponent(id)}`,
    });
  }

  if (rows.length > 0 && data.length === 0) throw new Error("No valid USAspending awards in response.");
  return { data, asOf };
}

function sampleAwards(agency: AwardAgency) {
  const samples = {
    DoD: [
      { recipient: "Example Flight Systems", description: "Aircraft fleet sustainment and depot support", amountUsd: 82_000_000 },
      { recipient: "Example Avionics Group", description: "Modernization and integration of training avionics", amountUsd: 21_500_000 },
    ],
    NASA: [
      { recipient: "Example Orbital Systems", description: "Earth science instrument integration services", amountUsd: 38_000_000 },
      { recipient: "Example Research Aerospace", description: "Mission operations and ground data support", amountUsd: 15_600_000 },
    ],
  };
  const now = Date.now();
  const data = samples[agency].map((item, index): ContractAward => ({
    ...item,
    id: `sample-${agency}-${index + 1}`,
    awardId: `SAMPLE-${agency.toUpperCase()}-${index + 1}`,
    agency,
    date: relativeUtcDate(-3 - index * 5, now),
    url: null,
  }));
  return { data, asOf: null };
}

function getAgencyAwards(agency: AwardAgency) {
  return cachedFeed(
    `awards:${agency}`,
    AWARD_TTL,
    AWARD_SOURCE,
    () => loadAwards(agency),
    () => sampleAwards(agency),
  );
}

export async function getAwards(): Promise<{
  dod: DataEnvelope<ContractAward[]>;
  nasa: DataEnvelope<ContractAward[]>;
}> {
  const [dod, nasa] = await Promise.all([getAgencyAwards("DoD"), getAgencyAwards("NASA")]);
  return { dod, nasa };
}

async function loadLaunches() {
  const rows = responseRows(await fetchJson(LAUNCH_UPCOMING));
  const data: OrbitalLaunch[] = [];
  let asOf: string | null = null;

  for (const value of rows) {
    const row = record(value);
    if (!row) continue;
    const id = cleanText(row.id);
    const name = cleanText(row.name);
    if (!id || !name) continue;
    const provider = record(row.launch_service_provider);
    const configuration = record(record(row.rocket)?.configuration);
    const status = record(row.status);
    const precision = record(row.net_precision);
    const modified = timestamp(row.last_updated);
    if (modified && (!asOf || modified > asOf)) asOf = modified;

    data.push({
      id,
      name,
      provider: cleanText(provider?.name) ?? "Unknown provider",
      vehicle: cleanText(configuration?.full_name) ?? cleanText(configuration?.name) ?? "Unknown vehicle",
      pad: cleanText(record(row.pad)?.name) ?? "Pad pending",
      status: cleanText(status?.abbrev) ?? cleanText(status?.name) ?? "Unknown",
      net: timestamp(row.net),
      precision: cleanText(precision?.name) ?? cleanText(precision?.abbrev),
      url: `${LAUNCH_BASE}${encodeURIComponent(id)}/`,
    });
  }

  if (rows.length > 0 && data.length === 0) throw new Error("No valid Launch Library 2 launches in response.");
  return { data, asOf };
}

function sampleLaunches() {
  const now = Date.now();
  const missions = [
    { name: "Example Earth observation mission", provider: "Example Launch Services", vehicle: "Illustrative medium-lift vehicle" },
    { name: "Example smallsat rideshare", provider: "Example Orbital Transport", vehicle: "Illustrative small-lift vehicle" },
    { name: "Example communications mission", provider: "Example Launch Services", vehicle: "Illustrative medium-lift vehicle" },
  ];
  const data = missions.map((mission, index): OrbitalLaunch => ({
    ...mission,
    id: `sample-launch-${index + 1}`,
    pad: "Example launch site",
    status: "Illustrative",
    net: `${relativeUtcDate(3 + index * 6, now)}T12:00:00.000Z`,
    precision: "Day",
    url: null,
  }));
  return { data, asOf: null };
}

export function getLaunches(): Promise<DataEnvelope<OrbitalLaunch[]>> {
  return cachedFeed("launches", LAUNCH_TTL, LAUNCH_SOURCE, loadLaunches, sampleLaunches);
}
