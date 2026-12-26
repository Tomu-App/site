<script lang="ts">
  import { languageNames } from "#lib/language-names.ts";
  import LanguageLinks from "#lib/components/LanguageLinks.svelte";
  import NavMenu from "#lib/components/NavMenu.svelte";
  import * as m from "#lib/paraglide/messages.js";
  import { getLocale } from "#lib/paraglide/runtime.js";
</script>

<nav aria-label={m.lang_switcher_label()}>
  <NavMenu class="relative">
    {#snippet label()}<span lang={getLocale()}>{languageNames[getLocale()]()}</span>{/snippet}
    <div class="absolute top-full right-0 z-10 mt-1 min-w-full rounded-lg border-2 bg-door-deep p-1">
      <LanguageLinks />
    </div>
  </NavMenu>
</nav>
