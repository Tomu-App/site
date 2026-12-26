import { env, waitUntil } from "cloudflare:workers";
import { getDb } from "#lib/server/db/index.ts";
import { renderReleaseNotes } from "#lib/server/release-notes.ts";
import { latestRelease } from "#lib/server/releases.ts";

export const prerender = false;

// Read `url` so this reruns on a language switch, as the dev log does.
export const load = async ({ url }) => {
  void url.pathname;
  const release = await latestRelease({
    db: getDb(env.DB),
    now: Date.now(),
    fetch: (input, init) => fetch(input, init),
    token: env.GITHUB_TOKEN,
    defer: waitUntil,
  });
  return { release: release && { ...release, notes: renderReleaseNotes(release.notes) } };
};
