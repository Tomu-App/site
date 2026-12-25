import { SITE_ORIGIN } from "../../site";
import type { Lang, Post } from "./posts";

const escape = (value: string) =>
  value.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

interface FeedOptions {
  title: string;
  description: string;
  pageUrl: string;
  feedUrl: string;
  postUrl: (slug: string) => string;
}

/** RSS 2.0 with the full body of every post. */
export function buildFeed(posts: Post[], lang: Lang, opts: FeedOptions): string {
  const items = posts.map(({ slug, date, text }) => {
    const { title, html } = text[lang];
    const url = escape(opts.postUrl(slug));
    // Feed readers have no base URL, so site-relative links need the origin. `//host` links already have one.
    const body = html.replace(/href="\/(?!\/)/g, `href="${SITE_ORIGIN}/`);
    return `<item>
<title>${escape(title)}</title>
<link>${url}</link>
<guid isPermaLink="true">${url}</guid>
<pubDate>${date.toUTCString()}</pubDate>
<description>${escape(body)}</description>
</item>
`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escape(opts.title)}</title>
<link>${escape(opts.pageUrl)}</link>
<description>${escape(opts.description)}</description>
<language>${lang}</language>
<atom:link href="${escape(opts.feedUrl)}" rel="self" type="application/rss+xml"/>
${items.join("")}</channel>
</rss>
`;
}
