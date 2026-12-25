import { posts } from "#lib/server/devlog/index.ts";
import { localized, PAGE_SIZE } from "#lib/server/devlog/localized.ts";
import { getLocale } from "#lib/paraglide/runtime.js";

export const prerender = true;

// Read `url` so this reruns on a language switch: getLocale() alone is invisible to SvelteKit,
// which then keeps the old language on screen. A polyglot with a very good memory.
export const load = ({ url }) => {
  void url.pathname;
  return {
    posts: posts.slice(0, PAGE_SIZE).map((post) => localized(post, getLocale())),
    chunks: Math.max(0, Math.ceil(posts.length / PAGE_SIZE) - 1),
  };
};
