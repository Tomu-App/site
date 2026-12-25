import { posts } from "#lib/server/devlog/index.ts";
import { localized, PAGE_SIZE } from "#lib/server/devlog/localized.ts";
import { getLocale } from "#lib/paraglide/runtime.js";

export const prerender = true;

export const load = () => ({
  posts: posts.slice(0, PAGE_SIZE).map((post) => localized(post, getLocale())),
  chunks: Math.max(0, Math.ceil(posts.length / PAGE_SIZE) - 1),
});
