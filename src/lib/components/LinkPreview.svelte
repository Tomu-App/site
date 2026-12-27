<script lang="ts">
  import { componentEmbed } from "#lib/link-preview.ts";
  import { getLocale } from "#lib/paraglide/runtime.js";
  import { SITE_ORIGIN } from "#lib/site.ts";

  // Open Graph is for everyone who shows link previews; Discord takes the component embed instead.
  let { title, description, components }: { title: string; description: string; components: object[] } =
    $props();
</script>

<svelte:head>
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <!-- The banner padded to 2:1, so apps that crop previews keep the logo and the note. -->
  <meta property="og:image" content="{SITE_ORIGIN}/og-{getLocale()}.png" />
  <meta property="og:image:width" content="2560" />
  <meta property="og:image:height" content="1344" />
  <meta name="twitter:card" content="summary_large_image" />
  {@html componentEmbed(components)}
</svelte:head>
