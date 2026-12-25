<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import * as m from "#lib/paraglide/messages.js";
  import { getLocale, localizeUrl, locales, setLocale, type Locale } from "#lib/paraglide/runtime.js";

  const names: Record<Locale, () => string> = { de: m.lang_de, en: m.lang_en };

  // Plain links so switching works without JavaScript; `href` is the same page in the other language.
  const links = $derived(
    locales.map((locale) => {
      const url = localizeUrl(page.url, { locale });
      // "/en/" would 404 (no trailing slashes); keep "/" for the root.
      const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
      return { locale, href: path + url.search + url.hash };
    }),
  );

  // Without JavaScript the <details> still opens and closes; these only add the extra ways to close it.
  let open = $state(false);
  let details: HTMLDetailsElement;
  let summary: HTMLElement;

  afterNavigate(() => {
    open = false;
  });

  function onkeydown(event: KeyboardEvent) {
    if (!open || event.key !== "Escape") return;
    open = false;
    summary.focus();
  }

  function onoutsideclick(event: MouseEvent) {
    if (!details.contains(event.target as Node)) open = false;
  }

  function onclick(event: MouseEvent, locale: Locale) {
    // Leave new-tab and modified clicks to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setLocale(locale);
  }
</script>

<svelte:window {onkeydown} onclick={onoutsideclick} />

<nav aria-label={m.lang_switcher_label()}>
  <details bind:this={details} bind:open class="group relative">
    <summary
      bind:this={summary}
      class="flex min-h-12 cursor-pointer list-none items-center gap-1 rounded-lg px-2 text-base font-semibold text-door-ink hover:underline sm:px-4 sm:text-lg [&::-webkit-details-marker]:hidden"
    >
      <span lang={getLocale()}>{names[getLocale()]()}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 8"
        class="w-3 fill-none stroke-current stroke-2 group-open:rotate-180"
        ><path d="M1 1.5 6 6.5 11 1.5" /></svg
      >
    </summary>
    <ul class="absolute top-full right-0 z-10 mt-1 min-w-full rounded-lg bg-door-deep p-1">
      {#each links as { locale, href } (locale)}
        <li>
          <a
            {href}
            hreflang={locale}
            lang={locale}
            aria-current={locale === getLocale() ? "true" : undefined}
            onclick={(event) => onclick(event, locale)}
            class="flex min-h-12 items-center rounded-lg px-4 text-lg font-semibold text-door-muted hover:text-door-ink hover:underline aria-[current=true]:text-door-ink aria-[current=true]:underline"
            >{names[locale]()}</a
          >
        </li>
      {/each}
    </ul>
  </details>
</nav>
