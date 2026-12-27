import type { Plugin } from "vite";
import { fetchRelease, type AndroidRelease } from "../src/lib/server/releases.ts";

const ID = "virtual:android-release";

/**
 * Looks up the newest Android release once, while building, and hands it to the server code.
 * A production build fails if GitHub does not answer, so the live version stays as it is.
 */
export function androidReleasePlugin(): Plugin {
  let release: Promise<AndroidRelease | null> | undefined;
  return {
    name: "android-release",
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    async load(id) {
      if (id !== `\0${ID}`) return;
      release ??= fetchRelease(fetch, process.env.GITHUB_TOKEN).catch((error) => {
        if (process.env.REQUIRE_PROD_CONFIG === "1") throw error;
        this.warn(`no release looked up: ${error}`);
        return null;
      });
      return `export default ${JSON.stringify(await release)};`;
    },
  };
}
