import { cpSync, mkdirSync } from "node:fs";
import type { Plugin } from "vite";

/** Serves Sveltia CMS from our own origin instead of unpkg. */
export function copySveltiaPlugin(): Plugin {
  return {
    name: "copy-sveltia",
    // `config` runs before Vite lists static/, so the copies make it into the build.
    config() {
      const dist = "node_modules/@sveltia/cms/dist";
      mkdirSync("static/admin", { recursive: true });
      cpSync(`${dist}/sveltia-cms.js`, "static/admin/sveltia-cms.js");
      // "One script file," they said. It brought luggage: 5.x loads chunks/*.js next to itself and,
      // if they are missing, quietly goes to unpkg to fetch them. So the luggage travels with it.
      cpSync(`${dist}/chunks`, "static/admin/chunks", {
        recursive: true,
        filter: (file) => !file.endsWith(".map"),
      });
    },
  };
}
