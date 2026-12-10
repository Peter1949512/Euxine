import "server-only";

import type { EngineeringJob } from "@/lib/jobs";

import { cleanText, disciplineFor, expiredDeadline, object, officialUrl, plainDescription, publishedDeadline, seniorityFor } from "./jobs-normalize";

interface EnterpriseBoard {
  key: string;
  employer: string;
  careers: string;
  provider: "enterprise";
  platform: "talentbrew" | "icims";
  host: string;
  indexPaths: readonly string[];
  applyHosts: readonly string[];
}

export const enterpriseBoards: readonly EnterpriseBoard[] = [
  {
    key: "boeing",
    employer: "Boeing",
    careers: "https://jobs.boeing.com/",
    provider: "enterprise",
    platform: "talentbrew",
    host: "jobs.boeing.com",
    indexPaths: [
      "/category/engineering-jobs/185/11125/1",
      "/category/engineering-mechanical-and-structural-jobs/185/9248672/1",
      "/category/engineering-electronic-and-electrical-jobs/185/65605/1",
      "/category/engineering-systems-jobs/185/8707248/1",
      "/category/engineering-test-and-evaluation-jobs/185/2653/1",
    ],
    applyHosts: ["boeing.wd1.myworkdayjobs.com"],
  },
  {
    key: "l3harris",
    employer: "L3Harris",
    careers: "https://careers.l3harris.com/",
    provider: "enterprise",
    platform: "talentbrew",
    host: "careers.l3harris.com",
    indexPaths: [
      "/en/category/engineering-jobs/4832/61370/1",
      "/en/category/engineering-services-jobs/4832/8185200/1",
      "/en/category/manufacturing-jobs/4832/62323/1",
      "/en/category/quality-and-operational-excellen-jobs/4832/8698064/1",
    ],
    applyHosts: ["career-hcm20.ns2cloud.com"],
  },
  {
    key: "gd-mission-systems",
    employer: "General Dynamics Mission Systems",
    careers: "https://careers-gdms.icims.com/jobs/search?ss=1",
    provider: "enterprise",
    platform: "icims",
    host: "careers-gdms.icims.com",
    indexPaths: [0, 1, 2, 3, 4].map((page) => `/jobs/search?ss=1&in_iframe=1&pr=${page}`),
    applyHosts: ["careers-gdms.icims.com"],
  },
  {
    key: "joby-aviation",
    employer: "Joby Aviation",
    careers: "https://www.jobyaviation.com/careers",
    provider: "enterprise",
    platform: "icims",
    host: "careers-jobyaviation.icims.com",
    indexPaths: [0, 1, 2, 3, 4].map((page) => `/jobs/search?ss=1&in_iframe=1&pr=${page}`),
    applyHosts: ["careers-jobyaviation.icims.com"],
  },
];

export type { EnterpriseBoard };

const postingPaths = {
  talentbrew: /^\/(?:en\/)?job\/[^/]+\/[^/]+\/\d+\/(\d+)\/?$/,
  icims: /^\/jobs\/(\d+)\/[^/]+\/job\/?$/,
};

function attribute(tag: string, name: string): string | null {
  const match = new RegExp(`\\s${name}\\s*=\\s*(["'])(.*?)\\1`, "i").exec(tag);
  return match?.[2].replace(/&amp;/gi, "&") ?? null;
}

function textField(markup: string | undefined) {
  return cleanText(plainDescription(markup, true));
}

function officialPosting(board: EnterpriseBoard, value: string) {
  const candidate = new URL(value, `https://${board.host}`);
  const id = postingPaths[board.platform].exec(candidate.pathname)?.[1];
  candidate.search = "";
  candidate.hash = "";
  const url = id ? officialUrl(candidate.href, [board.host]) : null;
  return id && url ? { id, url } : null;
}

function makeListing(board: EnterpriseBoard, href: string, title: string, location: string | null, department: string, postedAt: string | null) {
  const posting = officialPosting(board, href);
  const discipline = disciplineFor(title, department);
  if (!posting || !discipline) return null;
  return {
    id: `${board.key}~${posting.id}`,
    title,
    employer: board.employer,
    location: location ?? "Location not listed",
    discipline,
    seniority: seniorityFor(title),
    postedAt,
    updatedAt: null,
    deadline: null,
    deadlinePending: true,
    description: null,
    sourceUrl: posting.url,
    applyUrl: posting.url,
  } satisfies EngineeringJob;
}

function usBoardDate(date: string | undefined) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s|$)/.exec(date ?? "");
  return match ? publishedDeadline(`${match[3]}-${match[1].padStart(2, "0")}-${match[2].padStart(2, "0")}`) : null;
}

function talentBrewList(board: EnterpriseBoard, html: string): EngineeringJob[] {
  const section = /id=["']search-results-list["']/.exec(html);
  if (!section) throw new Error("Official careers page is missing its job results.");
  const results = html.slice(section.index);
  const jobs: EngineeringJob[] = [];

  for (const [, item] of results.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
    const link = /<a\b[^>]*\bdata-job-id=["']\d+["'][^>]*>([\s\S]*?)<\/a>/i.exec(item);
    const href = link && attribute(link[0].split(">")[0], "href");
    const heading = /<h2\b[^>]*>([\s\S]*?)<\/h2>/i.exec(link?.[1] ?? "");
    const title = textField(heading?.[1] ?? link?.[1]);
    if (!href || !title) continue;
    const location = /<span\b[^>]*class=["'][^"']*\b(?:job-location|location)\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(item);
    const date = /<span\b[^>]*class=["'][^"']*\bdate\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i.exec(item);
    const job = makeListing(board, href, title, textField(location?.[1]), "", usBoardDate(textField(date?.[1]) ?? undefined));
    if (job) jobs.push(job);
  }

  return jobs;
}

function icimsList(board: EnterpriseBoard, html: string): EngineeringJob[] {
  if (!/class=["'][^"']*\biCIMS_JobsTable\b[^"']*["']/i.test(html)) throw new Error("Official careers iframe is missing its job results.");
  const jobs: EngineeringJob[] = [];

  for (const [, item] of html.matchAll(/<li\b[^>]*class=["'][^"']*\biCIMS_JobCardItem\b[^"']*["'][^>]*>([\s\S]*?)<\/li>/gi)) {
    const link = /<a\b[^>]*>[\s\S]*?<h3\b[^>]*>([\s\S]*?)<\/h3>/i.exec(item);
    const href = link && attribute(link[0].split(">")[0], "href");
    const title = textField(link?.[1]);
    if (!href || !title) continue;
    const locations = /Job Locations?<\/span>\s*<span\b[^>]*>([\s\S]*?)<\/span>|Job Locations?<\/span>\s*<\/dt>\s*<dd\b[^>]*>[\s\S]*?<span\b[^>]*>([\s\S]*?)<\/span>/i.exec(item);
    const category = /Category<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/i.exec(item);
    const date = /Posted Date<\/span>\s*<span\b[^>]*title=["']([^"']+)["']/i.exec(item);
    const location = textField(locations?.[1] ?? locations?.[2])?.replace(/^US-([A-Z]{2})-(.+)$/, "$2, $1") ?? null;
    const job = makeListing(board, href, title, location, textField(category?.[1]) ?? "", usBoardDate(date?.[1]));
    if (job) jobs.push(job);
  }

  return jobs;
}

async function fetchBoardPage(url: string) {
  return fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8_000), headers: { Accept: "text/html" } });
}

export async function loadEnterpriseBoard(board: EnterpriseBoard): Promise<{ data: EngineeringJob[]; asOf: null }> {
  const pages = await Promise.allSettled(board.indexPaths.map(async (path) => {
    const response = await fetchBoardPage(`https://${board.host}${path}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();
    return board.platform === "talentbrew" ? talentBrewList(board, html) : icimsList(board, html);
  }));
  if (pages.every((page) => page.status === "rejected")) throw new Error("Employer's official job index is unavailable.");
  const data = new Map<string, EngineeringJob>();
  for (const page of pages) {
    if (page.status === "fulfilled") for (const row of page.value) data.set(row.id, row);
  }
  return { data: [...data.values()], asOf: null };
}

function schemaPosting(html: string) {
  for (const [, script] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const entry = object(JSON.parse(script));
      if (entry?.["@type"] === "JobPosting") return entry;
    } catch {
      // Other page metadata can be malformed independently of the job posting.
    }
  }
  return null;
}

function visibleDeadline(description: string | null): string | null {
  const match = /(?:applications? (?:for this position )?(?:will be accepted until|close[sd]? on|deadline)|application closing date|closing date|apply by)\s*[:–-]?\s*(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+(\d{1,2}),?\s+(\d{4})\b/i.exec(description ?? "");
  if (!match) return null;
  const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const month = months.indexOf(match[1].slice(0, 3).toLowerCase()) + 1;
  return publishedDeadline(`${match[3]}-${String(month).padStart(2, "0")}-${match[2].padStart(2, "0")}`);
}

function applyLink(board: EnterpriseBoard, html: string, postingUrl: string): string | null {
  const classOrSelector = board.platform === "talentbrew" ? /data-selector-name=["']job-apply-link["']/i : /\biCIMS_ApplyOnlineButton\b/i;
  for (const [tag] of html.matchAll(/<a\b[^>]+>/gi)) {
    if (!classOrSelector.test(tag)) continue;
    const href = attribute(tag, "href");
    if (!href) continue;
    const candidate = new URL(href, postingUrl);
    const applyUrl = officialUrl(candidate.href, board.applyHosts, board.platform === "icims" ? new URL(postingUrl).pathname : undefined);
    if (applyUrl && (board.platform !== "icims" || candidate.searchParams.get("mode") === "apply")) return applyUrl;
  }
  return null;
}

export async function getEnterpriseJobDetail(board: EnterpriseBoard, listing: EngineeringJob): Promise<EngineeringJob | null> {
  const posting = officialPosting(board, listing.sourceUrl);
  if (!posting || `${board.key}~${posting.id}` !== listing.id) return null;
  const pageUrl = new URL(posting.url);
  if (board.platform === "icims") pageUrl.searchParams.set("in_iframe", "1");

  const response = await fetchBoardPage(pageUrl.href);
  if (response.status === 404 || response.status === 410) return null;
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const postingData = schemaPosting(html);
  if (!postingData) throw new Error("Official job page is missing its posting details.");
  const description = plainDescription(postingData.description, true);
  // iCIMS can emit placeholder expiration dates. Use its employer-authored closing text.
  const deadline = visibleDeadline(description) ?? (board.platform === "talentbrew" ? publishedDeadline(postingData.validThrough) : null);
  if (expiredDeadline(deadline, Date.now())) return null;
  const title = cleanText(postingData.title) ?? listing.title;
  return {
    ...listing,
    title,
    discipline: disciplineFor(title, cleanText(postingData.occupationalCategory) ?? "") ?? listing.discipline,
    seniority: seniorityFor(title, cleanText(postingData.employmentType) ?? ""),
    postedAt: listing.postedAt ?? (board.platform === "talentbrew" ? publishedDeadline(postingData.datePosted) : null),
    deadline,
    deadlinePending: !description && !deadline,
    description,
    applyUrl: applyLink(board, html, posting.url) ?? listing.applyUrl,
  };
}
