import { describe, expect, it } from "vitest";
import { buildSitemap } from "../src/lib/server/sitemap";

// Stand-in for Paraglide's localizeHref: the test runtime is compiled without the URL patterns.
const localize = (path: string, { locale }: { locale: "de" | "en" }) =>
  locale === "de" ? path : `/en${path === "/" ? "/" : path}`;

const page = (id: string) => ({ id, page: true });

describe("buildSitemap", () => {
  it("lists every page once per language with absolute URLs", () => {
    const xml = buildSitemap([page("/"), page("/privacy")], localize);
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])).toEqual([
      "https://tomu.foo/",
      "https://tomu.foo/en",
      "https://tomu.foo/privacy",
      "https://tomu.foo/en/privacy",
    ]);
  });

  it("links the language versions and marks German as x-default", () => {
    const xml = buildSitemap([page("/privacy")], localize);
    expect(xml).toContain('<xhtml:link rel="alternate" hreflang="en" href="https://tomu.foo/en/privacy"/>');
    expect(xml).toContain(
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://tomu.foo/privacy"/>',
    );
  });

  it("skips endpoints, token pages and parameterized routes", () => {
    const xml = buildSitemap(
      [{ id: "/bar", page: false }, page("/confirm"), page("/unsubscribe"), page("/blog/[slug]")],
      localize,
    );
    expect(xml).not.toContain("<loc>");
  });
});

describe("download page", () => {
  it("is listed in both languages", () => {
    const xml = buildSitemap([page("/download")], localize);
    expect(xml).toContain("<loc>https://tomu.foo/download</loc>");
    expect(xml).toContain("<loc>https://tomu.foo/en/download</loc>");
  });

  it("lists the Android test page in both languages", () => {
    const xml = buildSitemap([page("/download/android-test")], localize);
    expect(xml).toContain("<loc>https://tomu.foo/download/android-test</loc>");
    expect(xml).toContain("<loc>https://tomu.foo/en/download/android-test</loc>");
  });
});
