import { describe, expect, it } from "vitest";
import { componentEmbed, linkButtons, postList, textDisplay } from "../src/lib/link-preview.ts";

const payload = (html: string) => html.slice(html.indexOf(">") + 1, html.lastIndexOf("</script>"));

describe("component embed", () => {
  it("wraps the components in one red container", () => {
    const html = componentEmbed([textDisplay("x")]);
    expect(html.startsWith('<script id="discord:component-embed" type="application/json">')).toBe(true);
    expect(JSON.parse(payload(html))).toEqual({
      component: { type: 17, accent_color: 0xcf3427, components: [{ type: 10, content: "x" }] },
    });
  });

  it("cannot be closed early by its own text", () => {
    const html = componentEmbed([textDisplay("</script><b>")]);
    expect(payload(html)).not.toContain("<");
    expect(JSON.parse(payload(html)).component.components[0].content).toBe("</script><b>");
  });

  it("uses only the keys Discord allows on link buttons", () => {
    expect(linkButtons([{ label: "Go", url: "https://tomu.foo" }])).toEqual({
      type: 1,
      components: [{ type: 2, style: 5, label: "Go", url: "https://tomu.foo" }],
    });
  });

  it("lists three posts, shortened and unbreakable, within the size limit", () => {
    const posts = Array.from({ length: 4 }, (_, i) => ({
      title: `[${i}] ${"ü".repeat(500)}`,
      date: "1. Dez. 2026",
      url: `https://tomu.foo/devlog#${i}`,
    }));
    const list = postList(posts);
    expect(list.split("\n")).toHaveLength(3);
    expect(list).toContain("[\\[0\\] ü");
    expect(list).toContain("…](https://tomu.foo/devlog#0) · 1. Dez. 2026");
    const bytes = new TextEncoder().encode(payload(componentEmbed([textDisplay(list)])));
    expect(bytes.length).toBeLessThanOrEqual(3000);
  });
});
