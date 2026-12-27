<script lang="ts">
  import LinkPreview from "#lib/components/LinkPreview.svelte";
  import { linkButtons, textDisplay } from "#lib/link-preview.ts";
  import * as m from "#lib/paraglide/messages.js";
  import { localizeHref } from "#lib/paraglide/runtime.js";
  import { SITE_ORIGIN } from "#lib/site.ts";

  const steps = [
    {
      title: m.android_test_step_group_title,
      text: m.android_test_step_group_text,
      button: m.android_test_step_group_button,
      url: "https://groups.google.com/g/tomu-testers",
    },
    {
      title: m.android_test_step_tester_title,
      text: m.android_test_step_tester_text,
      button: m.android_test_step_tester_button,
      url: "https://play.google.com/apps/testing/foo.tomu",
    },
    {
      title: m.android_test_step_install_title,
      text: m.android_test_step_install_text,
      button: m.android_test_step_install_button,
      url: "https://play.google.com/store/apps/details?id=foo.tomu",
    },
  ];
</script>

<svelte:head>
  <title>{m.android_test_page_title()}</title>
  <meta name="description" content={m.android_test_intro()} />
</svelte:head>

<LinkPreview
  title={m.android_test_page_title()}
  description={m.android_test_intro()}
  components={[
    textDisplay(`# ${m.android_test_title()}\n${m.android_test_intro()}`),
    linkButtons([
      { label: m.download_test_link(), url: SITE_ORIGIN + localizeHref("/download/android-test") },
    ]),
  ]}
/>

<main class="mx-auto w-full max-w-2xl px-6 pt-12 pb-20 sm:px-10">
  <h1 class="text-4xl font-bold">{m.android_test_title()}</h1>
  <p class="mt-3 text-xl">{m.android_test_intro()}</p>

  <div class="slip action-note mt-12 px-7 pt-10 pb-7">
    <span class="magnet action-pin" aria-hidden="true"></span>
    <h2 class="text-2xl font-bold">{m.android_test_account_title()}</h2>
    <p class="mt-3 text-xl">{m.android_test_account_text()}</p>
    <p class="mt-3">{m.android_test_account_find()}</p>
    <p class="mt-3">{m.android_test_account_other()}</p>
  </div>

  <p class="mt-12 text-door-muted">{m.android_test_tabs()}</p>
  <ol class="steps mt-6 space-y-10">
    {#each steps as step (step.url)}
      <li>
        <h2 class="text-2xl font-bold">{step.title()}</h2>
        <p class="mt-1 text-xl">{step.text()}</p>
        <a
          href={step.url}
          class="btn-action mt-4 w-full text-center leading-tight"
          target="_blank"
          rel="noopener noreferrer"
        >
          {step.button()}
        </a>
      </li>
    {/each}
  </ol>
  <p class="mt-10">{m.android_test_error()}</p>

  <section class="mt-10 border-t-2 border-door-deep pt-8">
    <h2 class="text-2xl font-bold">{m.android_test_stay_title()}</h2>
    <p class="mt-2 text-xl">{m.android_test_stay_text()}</p>
    <a href={localizeHref("/download")} class="nav-item mt-6 w-fit underline">{m.android_test_back()}</a>
  </section>
</main>
