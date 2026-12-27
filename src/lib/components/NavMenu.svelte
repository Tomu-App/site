<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import type { Snippet } from "svelte";
  import { clickMenu, enterMenu, leaveMenu } from "#lib/menu.ts";

  let {
    label,
    children,
    class: klass = "",
  }: { label: Snippet; children: Snippet; class?: string } = $props();

  // Without JavaScript the <details> still opens and closes; these only add hover and the extra ways to close it.
  let open = $state(false);
  let byHover = false;
  let leaving: ReturnType<typeof setTimeout>;
  let details: HTMLDetailsElement;
  let summary: HTMLElement;

  afterNavigate(() => {
    open = false;
  });

  function set(menu: { open: boolean; byHover: boolean }) {
    ({ open, byHover } = menu);
  }

  // Mouse only: a finger "enters" right before its tap, which would then count as the click that keeps the menu open.
  function onpointerenter(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(leaving);
    set(enterMenu({ open, byHover }));
  }

  // The pointer crosses a gap between button and list, so leaving waits a moment for it to arrive.
  function onpointerleave(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    leaving = setTimeout(() => {
      // Closing would take the keyboard's focus with it, unless it is on the button, which stays.
      const focused = document.activeElement;
      if (focused === summary || !details.contains(focused)) set(leaveMenu({ open, byHover }));
    }, 200);
  }

  function onsummaryclick(event: MouseEvent) {
    event.preventDefault();
    clearTimeout(leaving);
    set(clickMenu({ open, byHover }));
  }

  // However it was closed, the next opening starts fresh.
  function ontoggle() {
    if (!open) byHover = false;
  }

  function onkeydown(event: KeyboardEvent) {
    if (!open || event.key !== "Escape") return;
    const inside = details.contains(document.activeElement);
    open = false;
    if (inside) summary.focus();
  }

  function onoutsideclick(event: MouseEvent) {
    if (!details.contains(event.target as Node)) open = false;
  }
</script>

<svelte:window {onkeydown} onclick={onoutsideclick} />

<details
  bind:this={details}
  bind:open
  {ontoggle}
  {onpointerenter}
  {onpointerleave}
  class="menu group {klass}"
>
  <summary
    bind:this={summary}
    onclick={onsummaryclick}
    class="nav-item cursor-pointer list-none [&::-webkit-details-marker]:hidden"
  >
    {@render label()}
    <svg
      aria-hidden="true"
      viewBox="0 0 12 8"
      class="w-3 fill-none stroke-current stroke-2 group-open:rotate-180"
      ><path d="M1 1.5 6 6.5 11 1.5" /></svg
    >
  </summary>
  {@render children()}
</details>
