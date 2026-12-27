import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import adapter from "@sveltejs/adapter-cloudflare";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { androidReleasePlugin } from "./vite-plugins/android-release.ts";
import { copySveltiaPlugin } from "./vite-plugins/copy-sveltia";

export default defineConfig({
  plugins: [
    copySveltiaPlugin(),
    androidReleasePlugin(),
    tailwindcss(),
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) => (filename.split(/[/\\]/).includes("node_modules") ? undefined : true),
      },
      // The adapter overwrites `main` of its config, so it gets its own file; dev bindings still come from wrangler.jsonc.
      adapter: adapter({
        config: "wrangler.sveltekit.jsonc",
        // Dev secrets come only from .env.local; production values live in .env.production (Vite loads that only for builds).
        platformProxy: { configPath: "wrangler.jsonc", envFiles: [".env.local"] },
      }),
      // English route dirs also exist unprefixed; only the localized URLs may be prerendered (no duplicate /privacy.html).
      prerender: {
        handleUnseenRoutes: "ignore",
        entries: [
          "/",
          "/en",
          "/impressum",
          "/datenschutz",
          "/en/legal-notice",
          "/en/privacy",
          "/devlog",
          "/en/devlog",
          "/devlog/feed.xml",
          "/en/devlog/feed.xml",
          "/download/android-test",
          "/en/download/android-test",
          "/bar",
          "/sitemap.xml",
        ],
      },
      csp: {
        mode: "auto",
        directives: {
          "default-src": ["self"],
          "script-src": ["self", "https://challenges.cloudflare.com"],
          "frame-src": ["https://challenges.cloudflare.com"],
          "connect-src": ["self", "https://challenges.cloudflare.com"],
          "img-src": ["self", "data:"],
          "style-src": ["self", "unsafe-inline"],
          "object-src": ["none"],
          "base-uri": ["self"],
          "form-action": ["self"],
          // Dropped from <meta> on prerendered pages (browsers ignore it there); dynamic pages send it as a header.
          "frame-ancestors": ["none"],
        },
      },
    }),

    paraglideVitePlugin({
      project: "./project.inlang",
      outdir: "./src/lib/paraglide",
      emitTsDeclarations: true,
      // Filesystem routes are English; the public German URLs come from the patterns below.
      // Base locale `de` stays unprefixed, English lives under `/en`. Patterns are matched in order (first match wins).
      strategy: ["url", "baseLocale"],
      urlPatterns: [
        {
          pattern: "/confirm",
          localized: [
            ["de", "/bestaetigen"],
            ["en", "/en/confirm"],
          ],
        },
        {
          pattern: "/unsubscribe",
          localized: [
            ["de", "/abmelden"],
            ["en", "/en/unsubscribe"],
          ],
        },
        {
          pattern: "/legal-notice",
          localized: [
            ["de", "/impressum"],
            ["en", "/en/legal-notice"],
          ],
        },
        {
          pattern: "/privacy",
          localized: [
            ["de", "/datenschutz"],
            ["en", "/en/privacy"],
          ],
        },
        {
          pattern: "/",
          localized: [
            ["de", "/"],
            ["en", "/en"],
          ],
        },
        // Everything else (/api/*, assets) passes through; only English gets the prefix.
        // `en` must stay first, or the `de` catch-all swallows `/en/...` when de-localizing.
        // Both locales share one entry: split into two, Paraglide found no `de` target for `/en/devlog`
        // and the "Deutsch" link stubbornly pointed back to English.
        {
          pattern: "/:path(.*)?",
          localized: [
            ["en", "/en/:path(.*)?"],
            ["de", "/:path(.*)?"],
          ],
        },
      ],
    }),
  ],
});
