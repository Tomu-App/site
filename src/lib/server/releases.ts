import { z } from "zod";

const RELEASES_URL = "https://api.github.com/repos/Tomu-App/app/releases?per_page=100";
const MAX_PAGES = 10;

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

/**
 * Reads page after page until one holds a release. Null only if GitHub has no more pages;
 * throws when a request fails or the page limit is reached without an answer.
 */
export async function fetchRelease(fetch: typeof globalThis.fetch, token?: string) {
  const all: unknown[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await fetch(page === 1 ? RELEASES_URL : `${RELEASES_URL}&page=${page}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "tomu-site",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(10_000),
    });
    const list: unknown = res.ok ? await res.json() : null;
    if (!Array.isArray(list)) throw new Error(`status ${res.status}`);
    all.push(...list);
    const release = pickRelease(all);
    if (release || list.length < 100) return release;
  }
  throw new Error("too many pages");
}
