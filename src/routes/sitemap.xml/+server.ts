import { routes } from "$app/manifest";
import { localizeHref } from "#lib/paraglide/runtime.js";
import { buildSitemap } from "../../lib/server/sitemap";

export const prerender = true;

// `routes`, not `prerendered`: SvelteKit fills `prerendered` only after prerendering, so here it would be empty.
// Asking for a list of finished pages while still finishing them: a sitemap with trust issues.
export const GET = () =>
  new Response(buildSitemap(routes, localizeHref), { headers: { "content-type": "application/xml" } });
