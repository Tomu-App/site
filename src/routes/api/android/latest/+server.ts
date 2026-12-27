import { env, waitUntil } from "cloudflare:workers";
import { getDb } from "../../../../lib/server/db/index";
import { latestRelease } from "../../../../lib/server/releases";

export const GET = async () => {
  const release = await latestRelease({
    db: getDb(env.DB),
    now: Date.now(),
    fetch: (input, init) => fetch(input, init),
    token: env.GITHUB_TOKEN,
    defer: waitUntil,
  });
  if (release === undefined) return Response.json({ error: "unavailable" }, { status: 503 });
  if (!release) return Response.json({ error: "none" }, { status: 404 });
  const { notes: _, ...latest } = release;
  return Response.json(latest, { headers: { "Cache-Control": "public, max-age=300" } });
};
