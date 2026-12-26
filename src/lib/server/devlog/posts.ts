import MarkdownIt from "markdown-it";
import { parse } from "yaml";
import { openExternalLinksInNewTab } from "../../content/external-links";

export type Lang = "de" | "en";

export interface Post {
  /** File name without ".de.md" / ".en.md". */
  slug: string;
  date: Date;
  text: Record<Lang, { title: string; html: string; excerpt: string; long: boolean }>;
}

const langs: Lang[] = ["de", "en"];

// Raw HTML in the markdown stays disabled (default).
const md = new MarkdownIt({ linkify: false, breaks: true });
openExternalLinksInNewTab(md);

/** Plain text of a markdown body, cut at a word boundary after `max` characters. */
export function excerpt(markdown: string, max = 256): { text: string; long: boolean } {
  const plain = md
    .parse(markdown, {})
    .filter((token) => ["inline", "fence", "code_block"].includes(token.type))
    .map((token) =>
      // Code blocks have no children, only content.
      (token.children ?? [token])
        .map((child) => {
          if (["text", "code_inline", "fence", "code_block"].includes(child.type)) return child.content;
          return child.type.endsWith("break") ? " " : "";
        })
        .join(""),
    )
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= max) return { text: plain, long: false };
  // One extra character, so a word ending exactly at `max` survives. A single huge word is cut hard.
  const space = plain.slice(0, max + 1).lastIndexOf(" ");
  return { text: `${plain.slice(0, space > 0 ? space : max)} …`, long: true };
}

function readFile(path: string, source: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${path}: missing frontmatter`);
  const meta = (parse(match[1]) ?? {}) as Record<string, unknown>;
  return { path, meta, draft: meta.draft === true, body: match[2].trim() };
}

function validate({ path, meta, body }: ReturnType<typeof readFile>) {
  const title = typeof meta.title === "string" ? meta.title.trim() : "";
  if (!title) throw new Error(`${path}: empty title`);
  const date = String(meta.date ?? "");
  const time = Date.parse(date);
  if (!/T.*(Z|[+-]\d\d:?\d\d)$/.test(date) || Number.isNaN(time)) {
    throw new Error(`${path}: date must be ISO 8601 with offset`);
  }
  if (!body) throw new Error(`${path}: empty body`);
  return { title, time, body };
}

/** `files` maps paths ending in `<slug>.<lang>.md` to their content. Newest first, without drafts. */
export function buildPosts(files: Record<string, string>): Post[] {
  const pairs = new Map<string, Partial<Record<Lang, ReturnType<typeof readFile>>>>();
  for (const [path, source] of Object.entries(files)) {
    const [, slug, lang] = /([^/]+)\.(de|en)\.md$/.exec(path) ?? [];
    if (!slug || !/^[a-z0-9_~-]+$/.test(slug)) {
      throw new Error(`${path}: file name must be <slug>.<de|en>.md with a url slug`);
    }
    pairs.set(slug, { ...pairs.get(slug), [lang]: readFile(path, source) });
  }

  const posts: Post[] = [];
  for (const [slug, pair] of pairs) {
    if (Object.values(pair).every((file) => file.draft)) continue;
    const entries = langs.map((lang) => {
      const file = pair[lang];
      if (!file) throw new Error(`${slug}.${lang}.md: missing, every post needs both languages`);
      if (file.draft !== pair.de?.draft) throw new Error(`${file.path}: draft differs from the German file`);
      const { title, time, body } = validate(file);
      const { text, long } = excerpt(body);
      return { lang, path: file.path, time, text: { title, html: md.render(body), excerpt: text, long } };
    });
    const [de, en] = entries;
    if (de.time !== en.time) throw new Error(`${en.path}: date differs from the German file`);
    posts.push({ slug, date: new Date(de.time), text: { de: de.text, en: en.text } });
  }
  return posts.sort((a, b) => b.date.getTime() - a.date.getTime());
}
