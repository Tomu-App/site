import { describe, expect, it } from "vitest";
import { buildFeed } from "../src/lib/server/devlog/feed";
import type { Post } from "../src/lib/server/devlog/posts";

const text = { title: 'A & <B> "C"', html: '<p><a href="/en">x</a></p>', excerpt: "x", long: false };
const post: Post = { slug: "a", date: new Date("2026-12-01T10:00:00+01:00"), text: { de: text, en: text } };
const feed = (posts: Post[]) =>
  buildFeed(posts, "en", {
    title: "T",
    description: "D",
    pageUrl: "https://tomu.foo/en/devlog",
    feedUrl: "https://tomu.foo/en/devlog/feed.xml",
    postUrl: (slug) => `https://tomu.foo/en/devlog#${slug}`,
  });

describe("dev log feed", () => {
  it("escapes the text and carries the full body with absolute links", () => {
    const xml = feed([post]);
    expect(xml).toContain("<title>A &amp; &lt;B&gt; &quot;C&quot;</title>");
    expect(xml).toContain("href=&quot;https://tomu.foo/en&quot;");
    expect(xml).toContain('<guid isPermaLink="true">https://tomu.foo/en/devlog#a</guid>');
    expect(xml).toContain("<pubDate>Tue, 01 Dec 2026 09:00:00 GMT</pubDate>");
  });

  it("is valid without posts", () => {
    expect(feed([])).toMatch(/<channel>[\s\S]*<\/rss>/);
    expect(feed([])).not.toContain("<item>");
  });
});
