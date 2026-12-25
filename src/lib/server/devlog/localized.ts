import type { Post } from "./posts";

/** Posts in the page itself; the rest follows in chunks of the same size. */
export const PAGE_SIZE = 20;

/** A post in one language, ready for the browser. */
export function localized({ slug, date, text }: Post, lang: keyof Post["text"]) {
  return { slug, date: date.toISOString(), ...text[lang] };
}
