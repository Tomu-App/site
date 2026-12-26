<script lang="ts">
  import "./layout.css";
  import { page } from "$app/state";
  import favicon from "#lib/assets/logo.svg";
  import AppsMenu from "#lib/components/AppsMenu.svelte";
  import LanguageSwitcher from "#lib/components/LanguageSwitcher.svelte";
  import Logo from "#lib/components/Logo.svelte";
  import NavSheet from "#lib/components/NavSheet.svelte";
  import * as m from "#lib/paraglide/messages.js";
  import { baseLocale, getLocale, localizeHref, locales } from "#lib/paraglide/runtime.js";
  import { SITE_ORIGIN } from "#lib/site.ts";

  let { children } = $props();

  // The server sets <html lang> only once, a client-side language switch has to follow up.
  $effect(() => {
    document.documentElement.lang = getLocale();
  });

  // Same page in every language, absolute URLs for search engines.
  const alternates = $derived(
    locales.map((locale) => ({
      locale,
      href: SITE_ORIGIN + localizeHref(page.url.pathname, { locale }).replace(/(.)\/+$/, "$1"),
    })),
  );
</script>

<svelte:head>
  <link rel="icon" href={favicon} type="image/svg+xml" />
  {#each alternates as { locale, href } (locale)}
    <link rel="alternate" hreflang={locale} {href} />
  {/each}
  <link rel="alternate" hreflang="x-default" href={alternates.find((a) => a.locale === baseLocale)?.href} />
</svelte:head>

<div class="flex min-h-screen flex-col">
  <header class="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-6 pt-3 sm:px-10 sm:pt-4">
    <a href={localizeHref("/")} class="inline-block"><Logo /></a>
    <div class="hidden items-center justify-end gap-1 sm:flex">
      <AppsMenu />
      <a
        href={localizeHref("/devlog")}
        class="nav-item"
        aria-current={page.url.pathname.endsWith("/devlog") ? "page" : undefined}>{m.nav_devlog()}</a
      >
      <LanguageSwitcher />
    </div>
    <NavSheet />
  </header>
  <div class="flex-1">
    {@render children()}
  </div>
  <footer class="mx-auto w-full max-w-6xl px-6 pb-10 sm:px-10">
    <nav class="flex flex-wrap gap-x-2 gap-y-1 border-t-2 border-door-deep pt-6">
      <a href={localizeHref("/download")} class="nav-item">{m.footer_download()}</a>
      <a href={localizeHref("/legal-notice")} class="nav-item">{m.footer_legal_notice()}</a>
      <a href={localizeHref("/privacy")} class="nav-item">{m.footer_privacy()}</a>
      <a href="https://github.com/Tomu-App" class="nav-item" target="_blank" rel="noopener noreferrer"
        >{m.footer_github()}</a
      >
    </nav>
  </footer>
</div>
