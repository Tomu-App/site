import { describe, expect, it } from "vitest";
import { buildPosts, excerpt } from "../src/lib/server/devlog/posts";

const file = (title: string, date: string, body = "Text", draft = false) =>
  `---\ntitle: "${title}"\ndate: ${date}\ndraft: ${draft}\n---\n\n${body}\n`;
const pair = (slug: string, date: string, body?: string, draft?: boolean) => ({
  [`/devlog/${slug}.de.md`]: file("Titel", date, body, draft),
  [`/devlog/${slug}.en.md`]: file("Title", date, body, draft),
});
const date = "2026-12-01T10:00:00+01:00";

describe("dev log posts", () => {
  it("sorts newest first and skips drafts", () => {
    const posts = buildPosts({
      ...pair("old", date),
      ...pair("new", "2026-12-20T10:00:00+01:00"),
      "/devlog/wip.de.md": file("T", date, "", true),
    });
    expect(posts.map((p) => p.slug)).toEqual(["new", "old"]);
  });

  it("accepts the _ and ~ the CMS keeps in file names", () => {
    expect(buildPosts(pair("neu-share_code-~2", date))).toHaveLength(1);
  });

  it("names the file of a missing or unfinished language", () => {
    const de = { "/devlog/a.de.md": file("T", date) };
    expect(() => buildPosts(de)).toThrow(/a\.en\.md/);
    expect(() => buildPosts({ ...de, "/devlog/a.en.md": file("T", date, "") })).toThrow(/a\.en\.md/);
  });

  it("shows a plain text excerpt, cut at a word boundary", () => {
    expect(excerpt("## Head\n\n- [link](https://x.y) **bold**")).toEqual({
      text: "Head link bold",
      long: false,
    });
    // A long code block has to make the post collapsible too.
    expect(excerpt("Short\n\n```\n" + "code ".repeat(100) + "\n```").long).toBe(true);
    expect(excerpt("word ".repeat(100))).toEqual({ text: "word ".repeat(51).trim() + " …", long: true });
  });
});
