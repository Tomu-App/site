import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "./db/index";
import { releaseCache } from "./db/schema";

const RELEASES_URL = "https://api.github.com/repos/Tomu-App/app/releases?per_page=100";
const MAX_AGE = 15 * 60_000;
const ID = "android";

export type AndroidRelease = {
  version: string;
  versionCode: number;
  date: string;
  apkUrl: string;
  size: number;
  releaseUrl: string;
  notes: string;
};

const githubRelease = z.object({
  tag_name: z.string(),
  draft: z.boolean(),
  prerelease: z.boolean(),
  published_at: z.string(),
  html_url: z.string(),
  body: z.string().nullish(),
  assets: z.array(z.object({ name: z.string(), size: z.number(), browser_download_url: z.string() })),
});

/** The highest published `vX.Y.Z` release that has its APK. Web, server and Android share the version. */
export function pickRelease(list: unknown): AndroidRelease | null {
  if (!Array.isArray(list)) return null;
  let best: AndroidRelease | null = null;
  for (const item of list) {
    const parsed = githubRelease.safeParse(item);
    if (!parsed.success || parsed.data.draft || parsed.data.prerelease) continue;
    const release = parsed.data;
    const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(release.tag_name);
    if (!match) continue;
    const [major, minor, patch] = match.slice(1).map(Number);
    if (minor > 99 || patch > 99) continue;
    const version = match.slice(1).join(".");
    const apk = release.assets.find((a) => a.name === `tomu-${version}.apk`);
    const versionCode = major * 10_000 + minor * 100 + patch;
    if (!apk || (best && best.versionCode >= versionCode)) continue;
    best = {
      version,
      versionCode,
      date: release.published_at,
      apkUrl: apk.browser_download_url,
      size: apk.size,
      releaseUrl: release.html_url,
      notes: release.body ?? "",
    };
  }
  return best;
}

type Deps = {
  db: Db;
  now: number;
  fetch: typeof fetch;
  token?: string;
  defer: (p: Promise<unknown>) => void;
};

/**
 * Asks GitHub and stores the answer. A failed request only moves `checkedAt`, so the last good
 * answer stays and the next try waits. Returns undefined on failure.
 */
async function refresh({ db, now, fetch, token }: Deps) {
  let release: AndroidRelease | null;
  let status: number | undefined;
  try {
    const res = await fetch(RELEASES_URL, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "tomu-site",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(5000),
    });
    status = res.status;
    const list: unknown = res.ok ? await res.json() : null;
    if (!Array.isArray(list)) throw new Error("no list");
    release = pickRelease(list);
  } catch {
    console.error("release check failed", status ?? "no answer");
    await db
      .insert(releaseCache)
      .values({ id: ID, data: "", checkedAt: now })
      .onConflictDoUpdate({ target: releaseCache.id, set: { checkedAt: now } });
    return undefined;
  }
  const row = { data: JSON.stringify(release), checkedAt: now };
  await db
    .insert(releaseCache)
    .values({ id: ID, ...row })
    .onConflictDoUpdate({ target: releaseCache.id, set: row });
  return release;
}

/** Null when there is no release; undefined when GitHub has never answered. */
export async function latestRelease(deps: Deps): Promise<AndroidRelease | null | undefined> {
  const [row] = await deps.db.select().from(releaseCache).where(eq(releaseCache.id, ID));
  if (!row) return refresh(deps);
  if (deps.now - row.checkedAt >= MAX_AGE) deps.defer(refresh(deps));
  return row.data ? (JSON.parse(row.data) as AndroidRelease | null) : undefined;
}
