import "server-only";

import { employers, type PublicJobBoard } from "@/lib/employers";
import type { EngineeringJob, EngineeringJobDetail, EngineeringJobFeed, JobSourceStatus } from "@/lib/jobs";

import { cachedFeed, fetchJson } from "./cache";
import { enterpriseBoards, getEnterpriseJobDetail, loadEnterpriseBoard, type EnterpriseBoard } from "./jobs-enterprise";
import { cleanText, disciplineFor, expiredDeadline, object, officialUrl, plainDescription, publishedDeadline, seniorityFor, sourceTimestamp } from "./jobs-normalize";

type AtsBoard = {
  key: string;
  employer: string;
  careers: string;
  slug: string;
} & Exclude<PublicJobBoard, { provider: "enterprise" }>;

type Board = AtsBoard | EnterpriseBoard;

const boards: readonly Board[] = employers.flatMap<Board>(({ key, name, careers, board }) => {
  if (!board) return [];
  if (board.provider === "enterprise") {
    const config = enterpriseBoards.find((candidate) => candidate.key === key);
    if (!config) throw new Error(`Missing enterprise recruiting configuration for ${key}`);
    return [{ ...config, employer: name, careers }];
  }
  const slug = "slug" in board ? board.slug ?? key : key;
  return [{ ...board, key, employer: name, careers, slug }];
});

const MAX_PARALLEL_BOARDS = 12;
const BOARD_TTL = 30 * 60_000;
const MAX_STALE_AGE = 24 * 60 * 60_000;
const greenhouseHosts = ["boards.greenhouse.io", "job-boards.greenhouse.io", "boards.eu.greenhouse.io", "job-boards.eu.greenhouse.io"];

interface Posting {
  id: string;
  title: string;
  location: string | null;
  department?: string | null;
  commitment?: string | null;
  postedAt?: string | null;
  updatedAt?: string | null;
  deadline?: string | null;
  description?: string | null;
  sourceUrl: string;
  applyUrl: string;
}

function greenhouseFeed(board: AtsBoard) {
  return `https://boards-api.greenhouse.io/v1/boards/${board.slug}/jobs`;
}

function boardFeed(board: AtsBoard) {
  switch (board.provider) {
    case "greenhouse": return greenhouseFeed(board);
    case "lever": return `https://api.lever.co/v0/postings/${board.slug}?mode=json`;
    case "ashby": return `https://api.ashbyhq.com/posting-api/job-board/${board.slug}`;
    case "pinpoint": return `https://${board.tenant}/postings.json`;
  }
}

function upstreamId(value: unknown): string | null {
  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return String(value);
  return typeof value === "string" && /^[a-z\d-]{1,100}$/i.test(value) ? value : null;
}

function metadata(row: Record<string, unknown>, names: readonly string[]): unknown {
  if (!Array.isArray(row.metadata)) return null;
  const entry = row.metadata.map(object).find((field) => typeof field?.name === "string" && names.includes(field.name.trim().toLowerCase()));
  return entry?.value;
}

function joinedText(value: unknown): string | null {
  return Array.isArray(value) ? value.map(cleanText).filter(Boolean).join(", ") || null : cleanText(value);
}

function publishedLocation(place: string | null, workplace: unknown): string | null {
  const arrangement = cleanText(workplace)?.toLowerCase();
  if (!arrangement || !["remote", "hybrid"].includes(arrangement)) return place;
  if (place?.toLowerCase().includes(arrangement)) return place;
  const label = arrangement === "remote" ? "Remote" : "Hybrid";
  return place ? `${place} · ${label}` : label;
}

function greenhousePosting(board: Extract<Board, { provider: "greenhouse" }>, row: Record<string, unknown>, id: string, title: string): Posting | null {
  const atsUrl = officialUrl(row.absolute_url, greenhouseHosts, `/${board.slug}/jobs/${id}`);
  const customUrl = board.customHost ? officialUrl(row.absolute_url, [board.customHost], new URL(board.careers).pathname) : null;
  const employerUrl = customUrl && new URL(customUrl).searchParams.get("gh_jid") === id ? customUrl : null;
  const sourceUrl = atsUrl ?? employerUrl;
  if (!sourceUrl) return null;
  const deadline = publishedDeadline(row.application_deadline) ?? publishedDeadline(metadata(row, ["application deadline", "application closing date"]));

  return {
    id, title, sourceUrl,
    applyUrl: atsUrl ? new URL("#application-form", atsUrl).href : sourceUrl,
    location: publishedLocation(cleanText(object(row.location)?.name), metadata(row, ["workplace type", "work arrangement"])),
    department: joinedText(metadata(row, ["job discipline", "department", "job family"])),
    commitment: joinedText(metadata(row, ["employment type", "job type"])),
    postedAt: sourceTimestamp(row.first_published),
    updatedAt: sourceTimestamp(row.updated_at),
    deadline,
    description: plainDescription(row.content, true),
  };
}

function leverPosting(board: AtsBoard, row: Record<string, unknown>, id: string, title: string): Posting | null {
  const prefix = `/${board.slug}/${id}`;
  const sourceUrl = officialUrl(row.hostedUrl, ["jobs.lever.co"], prefix);
  const applyUrl = officialUrl(row.applyUrl, ["jobs.lever.co"], `${prefix}/apply`);
  if (!sourceUrl || !applyUrl) return null;
  const categories = object(row.categories);
  const lists = Array.isArray(row.lists) ? row.lists.map(object).flatMap((section) => {
    const description = plainDescription(section?.content, true);
    return description ? [cleanText(section?.text), description].filter(Boolean) : [];
  }) : [];

  return {
    id, title, sourceUrl, applyUrl,
    location: publishedLocation(joinedText(categories?.allLocations) ?? cleanText(categories?.location), row.workplaceType),
    department: [cleanText(categories?.department), cleanText(categories?.team)].filter(Boolean).join(" "),
    commitment: cleanText(categories?.commitment),
    description: plainDescription([row.descriptionPlain, ...lists, row.additionalPlain].map((section) => plainDescription(section)).filter(Boolean).join("\n\n")),
  };
}

function ashbyPosting(board: Extract<AtsBoard, { provider: "ashby" }>, row: Record<string, unknown>, id: string, title: string): Posting | null {
  const prefix = `/${board.slug}/${id}`;
  const sourceUrl = officialUrl(row.jobUrl, ["jobs.ashbyhq.com"], prefix);
  const applyUrl = officialUrl(row.applyUrl, ["jobs.ashbyhq.com"], `${prefix}/application`);
  if (!sourceUrl || !applyUrl) return null;

  // Employers using Ashby's embedded board publish these same paths with embed=js.
  const posting = new URL(sourceUrl);
  const application = new URL(applyUrl);
  if (board.embedded) {
    posting.searchParams.set("embed", "js");
    application.searchParams.set("embed", "js");
  }

  return {
    id, title, sourceUrl: posting.href, applyUrl: application.href,
    location: publishedLocation(cleanText(row.location), row.isRemote === true ? "remote" : row.workplaceType),
    department: [cleanText(row.department), cleanText(row.team)].filter(Boolean).join(" "),
    commitment: cleanText(row.employmentType),
    postedAt: sourceTimestamp(row.publishedAt),
    description: plainDescription(row.descriptionPlain),
  };
}

function pinpointPosting(board: Extract<Board, { provider: "pinpoint" }>, row: Record<string, unknown>, id: string, title: string): Posting | null {
  const sourceUrl = officialUrl(row.url, [board.tenant], /^\/en\/postings\/[a-f\d-]+$/i);
  if (!sourceUrl) return null;
  const location = object(row.location);
  const locationName = [location?.city, location?.province].map(cleanText).filter(Boolean).join(", ");
  const sections = [
    plainDescription(row.description, true),
    cleanText(row.key_responsibilities_header),
    plainDescription(row.key_responsibilities, true),
    cleanText(row.skills_knowledge_expertise_header),
    plainDescription(row.skills_knowledge_expertise, true),
    cleanText(row.benefits_header),
    plainDescription(row.benefits, true),
  ];

  return {
    id, title, sourceUrl,
    applyUrl: new URL(`${new URL(sourceUrl).pathname}/applications/new`, sourceUrl).href,
    location: publishedLocation(locationName || cleanText(location?.name), row.workplace_type),
    department: cleanText(object(object(row.job)?.department)?.name),
    commitment: cleanText(row.employment_type_text),
    deadline: publishedDeadline(row.deadline_at),
    description: plainDescription(sections.filter(Boolean).join("\n\n")),
  };
}

function extractPosting(board: AtsBoard, row: Record<string, unknown> | null): Posting | null {
  if (!row) return null;
  const id = upstreamId(row.id);
  const title = cleanText(board.provider === "lever" ? row.text : row.title);
  if (!id || !title) return null;

  switch (board.provider) {
    case "greenhouse": return greenhousePosting(board, row, id, title);
    case "lever": return leverPosting(board, row, id, title);
    case "ashby": return ashbyPosting(board, row, id, title);
    case "pinpoint": return pinpointPosting(board, row, id, title);
  }
}

async function loadBoard(board: AtsBoard) {
  const payload = await fetchJson(boardFeed(board));
  const rows = board.provider === "lever" ? payload : object(payload)?.[board.provider === "pinpoint" ? "data" : "jobs"];
  if (!Array.isArray(rows)) throw new Error("Job board response is missing postings.");

  const jobIds = new Set<string>();
  const jobUrls = new Set<string>();
  const data: EngineeringJob[] = [];
  let valid = 0;

  for (const entry of rows) {
    const row = object(entry);
    const posting = extractPosting(board, row);
    if (!posting) continue;
    valid++;
    if (board.provider === "ashby" && row?.isListed === false) continue;

    const discipline = disciplineFor(posting.title, posting.department ?? "");
    const id = `${board.key}~${posting.id}`;
    const url = new URL(posting.sourceUrl);
    const urlKey = `${url.origin}${url.pathname}?${url.searchParams.get("gh_jid") ?? ""}`;
    if (!discipline || jobIds.has(id) || jobUrls.has(urlKey)) continue;
    jobIds.add(id);
    jobUrls.add(urlKey);

    data.push({
      id,
      title: posting.title,
      employer: board.employer,
      location: posting.location ?? "Location not listed",
      discipline,
      seniority: seniorityFor(posting.title, posting.commitment ?? ""),
      postedAt: posting.postedAt ?? null,
      updatedAt: posting.updatedAt ?? null,
      deadline: posting.deadline ?? null,
      description: posting.description ?? null,
      sourceUrl: posting.sourceUrl,
      applyUrl: posting.applyUrl,
    });
  }

  if (rows.length > 0 && valid === 0) throw new Error("No valid postings in the job board response.");
  return { data, asOf: null };
}

async function getBoard(board: Board) {
  const feed = await cachedFeed<EngineeringJob[]>(
    `jobs:${board.key}`,
    BOARD_TTL,
    { name: board.employer, url: board.careers },
    () => board.provider === "enterprise" ? loadEnterpriseBoard(board) : loadBoard(board),
    () => ({ data: [], asOf: null }),
  );
  const now = Date.now();
  const tooOld = feed.status === "stale" && feed.fetchedAt && now - Date.parse(feed.fetchedAt) >= MAX_STALE_AGE;
  const status = feed.status === "sample" || tooOld ? "unavailable" : feed.status;
  const jobs = status === "unavailable" ? [] : feed.data.filter(({ deadline }) => !expiredDeadline(deadline, now));
  const source: JobSourceStatus = {
    employer: board.employer,
    url: board.careers,
    status,
    checkedAt: status === "unavailable" ? null : feed.fetchedAt,
    count: jobs.length,
  };

  return { jobs, source };
}

export async function getEngineeringJobs(): Promise<EngineeringJobFeed> {
  const feeds = new Array<Awaited<ReturnType<typeof getBoard>>>(boards.length);
  let nextBoard = 0;
  await Promise.all(Array.from({ length: Math.min(MAX_PARALLEL_BOARDS, boards.length) }, async () => {
    while (nextBoard < boards.length) {
      const index = nextBoard++;
      feeds[index] = await getBoard(boards[index]);
    }
  }));
  const jobs = feeds.flatMap((feed) => feed.jobs.map((job) => ({ ...job, description: null })));
  jobs.sort((a, b) => (b.postedAt ?? b.updatedAt ?? "").localeCompare(a.postedAt ?? a.updatedAt ?? "") || a.title.localeCompare(b.title));
  return { jobs, sources: feeds.map(({ source }) => source) };
}

export async function getEngineeringJob(id: string): Promise<EngineeringJobDetail | null> {
  const [prefix, postingId, extra] = id.split("~");
  const board = boards.find(({ key }) => key === prefix);
  if (!board || !upstreamId(postingId) || extra !== undefined) return null;

  const { jobs, source } = await getBoard(board);
  const listing = jobs.find((candidate) => candidate.id === id);
  if (!listing || source.status === "unavailable") return null;
  const job: EngineeringJobDetail = { ...listing, sourceStatus: source.status, checkedAt: source.checkedAt };
  if (board.provider === "enterprise") {
    try {
      const detail = await getEnterpriseJobDetail(board, listing);
      return detail ? { ...detail, sourceStatus: source.status, checkedAt: source.checkedAt } : null;
    } catch {
      return job;
    }
  }
  if (board.provider !== "greenhouse") return job;

  try {
    const response = await fetch(`${greenhouseFeed(board)}/${postingId}`, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (response.status === 404 || response.status === 410) return null;
    if (!response.ok) return job;
    const detail = extractPosting(board, object(await response.json()));
    if (!detail || detail.id !== postingId) return job;
    const deadline = detail.deadline ?? job.deadline;
    if (expiredDeadline(deadline, Date.now())) return null;
    return { ...job, description: detail.description ?? null, deadline };
  } catch {
    return job;
  }
}
