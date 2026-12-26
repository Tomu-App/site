// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
  namespace Cloudflare {
    interface Env {
      /** Optional, so not in `secrets.required`. Raises GitHub's rate limit for the release check. */
      GITHUB_TOKEN?: string;
    }
  }

  namespace App {
    // interface Error {}
    // interface Locals {}
    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
  }
}

export {};
