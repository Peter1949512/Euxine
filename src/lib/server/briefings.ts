import "server-only";

import { lstat, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { parse } from "yaml";
import { BRIEFING_CATEGORIES, type BriefingNote, type Source } from "@/lib/domain";

const briefingDirectory = join(process.cwd(), "content", "briefings");
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const validDate = /^\d{4}-\d{2}-\d{2}$/;
const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonemptyText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isCalendarDate(value: string) {
  if (!validDate.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function httpsUrl(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("https://")) return undefined;
  try {
    const url = new URL(value);
    return !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function parseBriefing(slug: string, text: string): BriefingNote | null {
  const match = frontmatter.exec(text.replace(/^\uFEFF/, ""));
  if (!match) return null;

  const fields: unknown = parse(match[1], { schema: "core", maxAliasCount: 0 });
  if (!isRecord(fields)) return null;

  const date = nonemptyText(fields.date);
  const category = BRIEFING_CATEGORIES.find((option) => option === fields.category);
  const title = nonemptyText(fields.title);
  const summary = nonemptyText(fields.summary);
  const body = match[2].trim();

  if (!isCalendarDate(date) || !category || !title || !summary || !body) return null;
  if (category === "Daily note" && slug !== date) return null;
  if (fields.sample !== undefined && typeof fields.sample !== "boolean") return null;

  const sample = fields.sample === true;
  if (!Array.isArray(fields.sources) || (!sample && fields.sources.length === 0)) return null;

  const sources: Source[] = [];
  for (const source of fields.sources as unknown[]) {
    if (!isRecord(source)) return null;
    const name = nonemptyText(source.name);
    const url = httpsUrl(source.url);
    if (!name || !url) return null;
    sources.push({ name, url });
  }

  return { slug, date, category, title, summary, sample, sources, body };
}

export const getBriefing = cache(async (slug: string) => {
  if (slug.length > 100 || !validSlug.test(slug)) return null;
  const path = join(briefingDirectory, `${slug}.md`);

  try {
    if (!(await lstat(path)).isFile()) return null;
    return parseBriefing(slug, await readFile(path, "utf-8"));
  } catch {
    return null;
  }
});

export async function getBriefings() {
  const entries = await readdir(briefingDirectory, { withFileTypes: true }).catch(() => []);
  const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".md"));
  const notes = await Promise.all(files.map((file) => getBriefing(file.name.slice(0, -3))));

  return notes
    .filter((note): note is BriefingNote => note !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
