import "server-only";

import type { DataEnvelope, Source } from "@/lib/domain";

type FeedResult<T> = Pick<DataEnvelope<T>, "data" | "asOf">;

interface CacheEntry<T> {
  recent?: DataEnvelope<T>;
  pending?: Promise<DataEnvelope<T>>;
  refreshAt: number;
}

const globalCache = globalThis as typeof globalThis & {
  flightlineFeeds?: Map<string, CacheEntry<unknown>>;
};
const cache = (globalCache.flightlineFeeds ??= new Map());

export async function cachedFeed<T>(
  key: string,
  ttlMs: number,
  source: Source,
  load: () => Promise<FeedResult<T>>,
  sample: () => FeedResult<T>,
): Promise<DataEnvelope<T>> {
  let entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry) {
    entry = { refreshAt: 0 };
    cache.set(key, entry);
  }

  if (entry.pending) return entry.pending;
  if (entry.recent && Date.now() < entry.refreshAt) return entry.recent;

  const current = entry;
  current.pending = Promise.resolve().then(async () => {
    try {
      const result = await load();
      current.recent = { ...result, status: "fresh", source, fetchedAt: new Date().toISOString() };
      current.refreshAt = Date.now() + ttlMs;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed";
      console.warn(`[Flightline] ${source.name} (${key}): ${message}`);
      current.recent = current.recent && current.recent.status !== "sample"
        ? { ...current.recent, status: "stale" }
        : { ...sample(), status: "sample", source, fetchedAt: null };
      if (current.recent.status === "sample") current.recent.asOf = null;
      current.refreshAt = Date.now() + Math.min(ttlMs, 5 * 60_000);
    }

    return current.recent;
  }).finally(() => {
    current.pending = undefined;
  });

  return current.pending;
}

export async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function withTimeout<T>(task: Promise<T>, timeoutMs = 8_000): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => reject(new Error("Provider timed out")), timeoutMs);
  });

  try {
    return await Promise.race([task, deadline]);
  } finally {
    clearTimeout(timeout);
  }
}
