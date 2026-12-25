import { SITE_ORIGIN } from "../site";

type Locale = "de" | "en";

/** Pages that only make sense with a token from a mail, so search engines stay out. */
const EXCLUDED = new Set(["/confirm", "/unsubscribe"]);

/**
 * Sitemap for all static pages in `routes` (see `$app/manifest`), one `<url>` per language.
 * `localize` is Paraglide's `localizeHref`, passed in so tests need no compiled URL patterns.
 */
export function buildSitemap(
  routes: ReadonlyArray<{ id: string; page: boolean }>,
  localize: (path: string, options: { locale: Locale }) => string,
): string {
  const absolute = (path: string, locale: Locale) =>
    SITE_ORIGIN + localize(path, { locale }).replace(/(.)\/+$/, "$1");
  const alternate = (hreflang: string, href: string) =>
    `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`;

  const urls = routes
    .filter(({ id, page }) => page && !id.includes("[") && !EXCLUDED.has(id))
    .flatMap(({ id }) => {
      const de = absolute(id, "de");
      const en = absolute(id, "en");
      const alternates = [alternate("de", de), alternate("en", en), alternate("x-default", de)].join("\n");
      return [de, en].map((loc) => `  <url>\n    <loc>${loc}</loc>\n${alternates}\n  </url>`);
    });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}
