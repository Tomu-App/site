<script lang="ts">
  import * as m from "#lib/paraglide/messages.js";
  import { localizeHref } from "#lib/paraglide/runtime.js";
  import { APP_URL } from "#lib/site.ts";
</script>

<ul class="space-y-1">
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
