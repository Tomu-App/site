import { error, json } from "@sveltejs/kit";
import { posts } from "#lib/server/devlog/index.ts";
import { localized, PAGE_SIZE } from "#lib/server/devlog/localized.ts";

export const prerender = true;

const langs = ["de", "en"] as const;

// The language is a path segment, not the localized URL: `entries` can then list every file for both languages.
export const entries = () =>
  langs.flatMap((lang) =>
    Array.from({ length: Math.ceil(posts.length / PAGE_SIZE) - 1 }, (_, i) => ({
      lang,
      chunk: String(i + 2),
    })),
  );

export const GET = ({ params }) => {
  const lang = langs.find((l) => l === params.lang);
  const start = (Number(params.chunk) - 1) * PAGE_SIZE;
  if (!lang || !(start >= PAGE_SIZE && start < posts.length)) error(404);
  return json(posts.slice(start, start + PAGE_SIZE).map((post) => localized(post, lang)));
};
