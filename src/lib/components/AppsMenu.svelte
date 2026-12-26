<script lang="ts">
  import AppLinks from "#lib/components/AppLinks.svelte";
  import NavMenu from "#lib/components/NavMenu.svelte";
  import * as m from "#lib/paraglide/messages.js";
</script>

<NavMenu class="relative">
  {#snippet label()}{m.nav_apps()}{/snippet}
  <div class="absolute top-full right-0 z-10 mt-1 w-72 rounded-lg border-2 bg-door-deep p-1">
    <AppLinks />
  </div>
</NavMenu>
