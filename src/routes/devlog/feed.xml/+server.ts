import { posts } from "#lib/server/devlog/index.ts";
import { buildFeed } from "#lib/server/devlog/feed.ts";
import * as m from "#lib/paraglide/messages.js";
import { getLocale, localizeHref } from "#lib/paraglide/runtime.js";
import { SITE_ORIGIN } from "#lib/site.ts";

export const prerender = true;

export const GET = () => {
  const pageUrl = SITE_ORIGIN + localizeHref("/devlog");
  return new Response(
    buildFeed(posts, getLocale(), {
      title: m.devlog_page_title(),
      description: m.devlog_intro(),
      pageUrl,
      feedUrl: SITE_ORIGIN + localizeHref("/devlog/feed.xml"),
      postUrl: (slug) => `${pageUrl}#${slug}`,
    }),
    { headers: { "content-type": "application/rss+xml; charset=utf-8" } },
  );
};
