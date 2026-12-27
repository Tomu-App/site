/**
 * Discord component embeds: Components V2 as JSON in the page head, read by Discord's crawler.
 * https://docs.discord.com/developers/link-previews/component-embeds (at most 3,000 bytes).
 */

/** The red of the fridge magnet (`--magnet` in layout.css). */
const ACCENT = 0xcf3427;
const TITLE_LENGTH = 80;

export const textDisplay = (content: string) => ({ type: 10, content });

export const gallery = (url: string, description: string) => ({
  type: 12,
  items: [{ media: { url }, description }],
});

/** Link buttons only (style 5). Any other key makes Discord drop the whole embed. */
export const linkButtons = (buttons: { label: string; url: string }[]) => ({
  type: 1,
  components: buttons.map(({ label, url }) => ({ type: 2, style: 5, label, url })),
});

/** The three newest posts as one markdown line each. */
export function postList(posts: { title: string; date: string; url: string }[]) {
  return posts
    .slice(0, 3)
    .map(({ title, date, url }) => {
      const chars = [...title];
      const short = chars.length > TITLE_LENGTH ? `${chars.slice(0, TITLE_LENGTH - 1).join("")}…` : title;
      return `[${short.replace(/[\\[\]*_~`|]/g, "\\$&")}](${url}) · ${date}`;
    })
    .join("\n");
}

export function componentEmbed(components: object[]) {
  const json = JSON.stringify({ component: { type: 17, accent_color: ACCENT, components } });
  // `<` as an escape, so no post title can close the element early.
  const safe = json.replaceAll("<", "\\u003c");
  // The closing tag is split, or Svelte and friends would see the end of a script block in the source.
  return `<script id="discord:component-embed" type="application/json">${safe}</${"script"}>`;
}
