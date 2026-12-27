import { describe, expect, it } from "vitest";
import { renderReleaseNotes } from "../src/lib/server/release-notes";

describe("renderReleaseNotes", () => {
  it("shows raw HTML as text", () => {
    expect(renderReleaseNotes("<script>alert(1)</script>")).not.toContain("<script");
  });

  it("makes no javascript: link", () => {
    expect(renderReleaseNotes("[x](javascript:alert(1))")).not.toContain("href=");
  });

  it("renders lists and opens links in a new tab", () => {
    const html = renderReleaseNotes("- [a](https://example.com)");
    expect(html).toContain("<li>");
    expect(html).toContain('target="_blank"');
  });
});
