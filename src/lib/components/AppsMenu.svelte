<script lang="ts">
  import NavMenu from "#lib/components/NavMenu.svelte";
  import * as m from "#lib/paraglide/messages.js";
  import { localizeHref } from "#lib/paraglide/runtime.js";
  import { APP_URL } from "#lib/site.ts";
</script>

<!-- On narrow screens the list hangs from the whole nav row: under "Apps" alone it would leave the screen. -->
<NavMenu class="sm:relative">
  {#snippet label()}{m.nav_apps()}{/snippet}
  <ul
    class="absolute top-full right-0 z-10 mt-1 w-72 max-w-[calc(100vw-3rem)] space-y-1 rounded-lg border-2 bg-door-deep p-1"
  >
    <li>
      <a href={localizeHref("/download")} class="menu-item menu-item-marked block px-4 py-2">
        <span class="block text-lg font-bold">{m.apps_android()}</span>
        <span class="block text-base">{m.apps_android_hint()}</span>
      </a>
    </li>
    <li>
      <a href={APP_URL} class="menu-item block px-4 py-2">
        <span class="block text-lg font-semibold">{m.apps_web()}</span>
        <span class="block text-base">{m.apps_web_hint()}</span>
      </a>
    </li>
  </ul>
</NavMenu>
