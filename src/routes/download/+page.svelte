<script lang="ts">
  import LinkPreview from "#lib/components/LinkPreview.svelte";
  import { linkButtons, textDisplay } from "#lib/link-preview.ts";
  import * as m from "#lib/paraglide/messages.js";
  import { getLocale, localizeHref } from "#lib/paraglide/runtime.js";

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

<main class="download mx-auto w-full max-w-5xl px-6 pt-12 pb-20 sm:px-10">
  <div class="get">
    <h1 class="text-4xl font-bold">{m.download_title()}</h1>
    {#if data.release}
      {@const release = data.release}
      <p class="mt-3 text-xl">{m.download_intro()}</p>
      <a href={release.apkUrl} class="btn-action mt-6 w-full sm:w-auto">{m.download_button()}</a>
      <p class="mt-4 text-door-muted">
        {m.download_version({ version: release.version })} ·
        <time datetime={release.date}>{format.format(new Date(release.date))}</time> ·
        {megabytes.format(release.size / 1_000_000)} MB · {m.download_requirement()}
      </p>
    {:else}
      <p class="mt-6 text-xl">{m.download_coming()}</p>
    {/if}
  </div>

  <aside class="test slip action-note" aria-labelledby="test-title">
    <span class="magnet action-pin" aria-hidden="true"></span>
    <h2 id="test-title" class="text-2xl font-bold">{m.download_test_title()}</h2>
    <p class="mt-3">{m.download_test_text()}</p>
    <a
      href={localizeHref("/download/android-test")}
      class="btn-outline mt-6 w-full text-center leading-tight"
    >
      {m.download_test_link()}
    </a>
  </aside>

  {#if data.release}
    <div class="rest">
      <section aria-labelledby="install-title" class="border-t-2 border-door-deep pt-10">
        <h2 id="install-title" class="text-2xl font-bold">{m.download_install_title()}</h2>
        <ol class="steps mt-6 space-y-5 text-xl">
          <li>{m.download_step_download()}</li>
          <li>{m.download_step_open()}</li>
          <li>{m.download_step_allow()}</li>
          <li>{m.download_step_install()}</li>
        </ol>
        <p class="mt-6 text-door-muted">{m.download_data_note()}</p>
      </section>

      <details class="mt-12 text-door-muted">
        <summary class="min-h-12 cursor-pointer py-2 font-semibold">{m.download_notes_title()}</summary>
        <!-- eslint-disable-next-line svelte/no-at-html-tags -->
        <div class="legal">{@html data.release.notes}</div>
      </details>
    </div>
  {/if}
</main>

<style>
  /* Phone: APK, then the test note, then the how-to. Wide: the note hangs beside both. */
  .download {
    display: grid;
    grid-template-areas: "get" "test" "rest";
    row-gap: 3.5rem;
  }
  .get {
    grid-area: get;
  }
  .test {
    grid-area: test;
    padding: 2.75rem 1.75rem 2rem;
  }
  .rest {
    grid-area: rest;
  }
  @media (min-width: 64rem) {
    .download {
      grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
      grid-template-areas: "get test" "rest test";
      grid-template-rows: auto 1fr;
      column-gap: 5rem;
    }
    .test {
      align-self: start;
      margin-top: 1.5rem;
    }
  }
</style>
