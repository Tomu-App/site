<script lang="ts">
  import { onMount, tick } from "svelte";
  import LinkPreview from "#lib/components/LinkPreview.svelte";
  import { linkButtons, postList, textDisplay } from "#lib/link-preview.ts";
  import * as m from "#lib/paraglide/messages.js";
  import { getLocale, localizeHref } from "#lib/paraglide/runtime.js";
  import { SITE_ORIGIN } from "#lib/site.ts";

  let { data } = $props();

  const feedHref = $derived(data && localizeHref("/devlog/feed.xml"));

  // Starts over when the page data changes (language switch).
  let older = $derived<typeof data.posts>(data && []);
  let loaded = $derived(data && 0);
  let loading = false;
  let mounted = $state(false);

  // Keyed by slug: a deploy between page and chunk shifts posts, which would repeat one.
  const posts = $derived([...data.posts, ...older.filter((o) => !data.posts.some((p) => p.slug === o.slug))]);
  const more = $derived(loaded < data.chunks);

  const format = $derived(
    new Intl.DateTimeFormat(getLocale() === "de" ? "de-DE" : "en-GB", {
      dateStyle: "medium",
      timeZone: "Europe/Berlin",
    }),
  );

  const embed = $derived.by(() => {
    const url = SITE_ORIGIN + localizeHref("/devlog");
    const newest = data.posts.map((post) => ({
      title: post.title,
      date: format.format(new Date(post.date)),
      url: `${url}#${post.slug}`,
    }));
    return [
      textDisplay(`# ${m.devlog_title()}\n${postList(newest) || m.devlog_empty()}`),
      linkButtons([{ label: m.devlog_all(), url }]),
    ];
  });

  async function loadOlder() {
    if (loading || !more) return false;
    loading = true;
    const locale = getLocale();
    try {
      const response = await fetch(`/devlog/older/${locale}/${loaded + 2}.json`);
      if (!response.ok) return false;
      const chunk: typeof data.posts = await response.json();
      if (locale !== getLocale()) return false; // Switched meanwhile: wrong language.
      older = [...older, ...chunk.filter((c) => !older.some((o) => o.slug === c.slug))];
      loaded += 1;
      return true;
    } catch {
      return false; // Offline: the button stays for another try.
    } finally {
      loading = false;
    }
  }

  // Reading `loaded` re-observes after each chunk, in case the button is still in view.
  function loadInView(node: Element) {
    void loaded;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadOlder(), {
      rootMargin: "600px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }

  onMount(async () => {
    mounted = true;
    // A link to an older post (RSS) needs its chunk first.
    const id = location.hash.slice(1);
    if (!id || document.getElementById(id)) return;
    while (!document.getElementById(id) && (await loadOlder())) await tick();
    document.getElementById(id)?.scrollIntoView();
  });
</script>

<svelte:head>
  <title>{m.devlog_page_title()}</title>
  <meta name="description" content={m.devlog_intro()} />
  <link rel="alternate" type="application/rss+xml" title={m.devlog_page_title()} href={feedHref} />
</svelte:head>

<LinkPreview title={m.devlog_page_title()} description={m.devlog_intro()} components={embed} />

<main class="mx-auto w-full max-w-6xl px-6 pt-12 pb-20 sm:px-10">
  <h1 class="text-4xl font-bold">{m.devlog_title()}</h1>
  <p class="mt-3 text-door-muted">{m.devlog_intro()}</p>
  <a class="mt-2 inline-block underline" href={feedHref} data-sveltekit-reload>{m.devlog_rss()}</a>

  {#if posts.length === 0}
    <p class="mt-10">{m.devlog_empty()}</p>
  {:else}
    <ol class="metro mt-10">
      {#each posts as post (post.slug)}
        <li id={post.slug}>
          <time datetime={post.date} class="text-door-muted">{format.format(new Date(post.date))}</time>
          <h2 class="text-2xl leading-tight font-bold wrap-break-word hyphens-auto">{post.title}</h2>
          {#if post.long}
            <details>
              <summary>
                <span class="excerpt">{post.excerpt}</span>
                <span class="toggle when-closed"
                  >{m.devlog_expand()}<span class="sr-only">: {post.title}</span></span
                >
                <span class="toggle when-open"
                  >{m.devlog_collapse()}<span class="sr-only">: {post.title}</span></span
                >
              </summary>
              <!-- eslint-disable-next-line svelte/no-at-html-tags -->
              <div class="legal">{@html post.html}</div>
            </details>
          {:else}
            <!-- eslint-disable-next-line svelte/no-at-html-tags -->
            <div class="legal">{@html post.html}</div>
          {/if}
        </li>
      {/each}
      <li class="terminus">
        {#if mounted && more}
          <button type="button" class="toggle" onclick={loadOlder} {@attach loadInView}
            >{m.devlog_load_older()}</button
          >
        {/if}
      </li>
    </ol>
  {/if}
</main>
