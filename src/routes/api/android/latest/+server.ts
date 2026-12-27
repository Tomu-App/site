import release from "virtual:android-release";

export const prerender = false;

export const GET = () => {
  if (!release) return Response.json({ error: "none" }, { status: 404 });
  const { notes: _, ...latest } = release;
  return Response.json(latest, { headers: { "Cache-Control": "public, max-age=300" } });
};
