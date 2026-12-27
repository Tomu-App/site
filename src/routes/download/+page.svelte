<script lang="ts">
  import LinkPreview from "#lib/components/LinkPreview.svelte";
  import { linkButtons, textDisplay } from "#lib/link-preview.ts";
  import * as m from "#lib/paraglide/messages.js";
  import { getLocale } from "#lib/paraglide/runtime.js";

  let { data } = $props();

  const locale = $derived(data && (getLocale() === "de" ? "de-DE" : "en-GB"));
  const format = $derived(
    new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Europe/Berlin" }),
  );
  const megabytes = $derived(
    new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  );

  const embed = $derived.by(() => {
    const heading = `# ${m.download_title()}`;
    const release = data.release;
    if (!release) return [textDisplay(`${heading}\n${m.download_coming()}`)];
    const version = m.download_version({ version: release.version });
    return [
      textDisplay(`${heading}\n${version} · ${megabytes.format(release.size / 1_000_000)} MB`),
      linkButtons([{ label: m.download_button(), url: release.apkUrl }]),
    ];
  });
</script>

<svelte:head>
  <title>{m.download_page_title()}</title>
  <meta name="description" content={m.download_intro()} />
</svelte:head>

<LinkPreview title={m.download_page_title()} description={m.download_intro()} components={embed} />

<main class="mx-auto w-full max-w-3xl px-6 pt-12 pb-20 sm:px-10">
  <h1 class="text-4xl font-bold">{m.download_title()}</h1>
  <p class="mt-3 text-door-muted">{m.download_intro()}</p>

  {#if data.release}
    {@const release = data.release}
    <p class="mt-10">
      {m.download_version({ version: release.version })} ·
      <time datetime={release.date}>{format.format(new Date(release.date))}</time> ·
      {megabytes.format(release.size / 1_000_000)} MB · {m.download_requirement()}
    </p>
    <a href={release.apkUrl} class="btn-action mt-4 w-full sm:w-auto">{m.download_button()}</a>

    <h2 class="mt-12 text-2xl font-bold">{m.download_install_title()}</h2>
    <ol class="mt-3 list-decimal space-y-2 pl-6">
      <li>{m.download_step_download()}</li>
      <li>{m.download_step_open()}</li>
      <li>{m.download_step_allow()}</li>
      <li>{m.download_step_install()}</li>
    </ol>
    <p class="mt-3">{m.download_data_note()}</p>

    <h2 class="mt-12 text-2xl font-bold">{m.download_notes_title()}</h2>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    <div class="legal mt-3">{@html release.notes}</div>
  {:else}
    <p class="mt-10 text-lg">{m.download_coming()}</p>
  {/if}
</main>
