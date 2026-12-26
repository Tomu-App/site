<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import AppLinks from "#lib/components/AppLinks.svelte";
  import LanguageLinks from "#lib/components/LanguageLinks.svelte";
  import * as m from "#lib/paraglide/messages.js";
  import { localizeHref } from "#lib/paraglide/runtime.js";

  // A popover, so it opens, closes on Escape and on a tap beside it without any script.
  let sheet: HTMLElement;

  function close() {
    sheet.hidePopover?.();
  }

  // Following a link inside the sheet must not leave it open over the new page.
  afterNavigate(close);

  // From 40rem up the header takes over; a sheet left open would be back on the next narrow window.
  function onresize() {
    if (window.matchMedia("(min-width: 40rem)").matches) close();
  }
</script>

<!-- `pagehide`: the web app link leaves the site, and "back" may restore this page as it was left. -->
<svelte:window {onresize} onpagehide={close} />

<button
  type="button"
  popovertarget="nav-sheet"
  class="nav-item cursor-pointer sm:hidden"
  aria-label={m.nav_menu()}
>
  <svg aria-hidden="true" viewBox="0 0 24 24" class="w-7 fill-none stroke-current stroke-2"
    ><path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" /></svg
  >
</button>

<div id="nav-sheet" popover bind:this={sheet} class="sheet sm:hidden">
  <div class="flex justify-end">
    <button
      type="button"
      popovertarget="nav-sheet"
      popovertargetaction="hide"
      class="nav-item cursor-pointer"
      aria-label={m.nav_close()}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" class="w-7 fill-none stroke-current stroke-2"
        ><path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" /></svg
      >
    </button>
  </div>
  <nav aria-label={m.nav_menu()} class="mt-2 space-y-4">
    <AppLinks />
    <a
      href={localizeHref("/devlog")}
      class="menu-item block px-4 py-2 text-lg font-semibold"
      aria-current={page.url.pathname.endsWith("/devlog") ? "page" : undefined}>{m.nav_devlog()}</a
    >
  </nav>
  <nav aria-label={m.lang_switcher_label()} class="mt-4 border-t-2 pt-4">
    <LanguageLinks />
  </nav>
</div>
