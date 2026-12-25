import de from "#lib/content/impressum.md?raw";
import en from "#lib/content/legal-notice.en.md?raw";
import { renderLegalMarkdown } from "#lib/content/render.ts";
import { getLocale } from "#lib/paraglide/runtime.js";

export const prerender = true;

// Own repo content, trusted; rendered at build time only. The placeholder guard runs for both languages.
// Read `url` so this reruns on a language switch: getLocale() alone is invisible to SvelteKit,
// which then keeps the old language on screen. A polyglot with a very good memory.
export const load = async ({ url }) => {
  void url.pathname;
  const rendered = { de: renderLegalMarkdown(de), en: renderLegalMarkdown(en) };
  return { html: rendered[getLocale()] };
};
