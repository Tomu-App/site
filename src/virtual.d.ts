/** Filled in at build time by vite-plugins/android-release.ts. */
declare module "virtual:android-release" {
  const release: import("./lib/server/releases").AndroidRelease | null;
  export default release;
}
