import release from "virtual:android-release";
import { renderReleaseNotes } from "#lib/server/release-notes.ts";

export const prerender = false;

export const load = () => ({
  release: release && { ...release, notes: renderReleaseNotes(release.notes) },
});
