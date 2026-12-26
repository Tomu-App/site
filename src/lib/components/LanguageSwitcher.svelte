<script lang="ts">
  import LanguageLinks from "#lib/components/LanguageLinks.svelte";
  import NavMenu from "#lib/components/NavMenu.svelte";
  import * as m from "#lib/paraglide/messages.js";
  import { getLocale, type Locale } from "#lib/paraglide/runtime.js";

  const names: Record<Locale, () => string> = { de: m.lang_de, en: m.lang_en };
</script>

<nav aria-label={m.lang_switcher_label()}>
  <NavMenu class="relative">
    {#snippet label()}<span lang={getLocale()}>{names[getLocale()]()}</span>{/snippet}
    <div class="absolute top-full right-0 z-10 mt-1 min-w-full rounded-lg border-2 bg-door-deep p-1">
      <LanguageLinks />
    </div>
  </NavMenu>
</nav>
