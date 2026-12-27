import { describe, expect, it, vi } from "vitest";
import { fetchRelease, pickRelease } from "../src/lib/server/releases";

function gh(tag: string, over: Record<string, unknown> = {}) {
  const apk = `tomu-${tag.replace("v", "")}.apk`;
  return {
    tag_name: tag,
    draft: false,
    prerelease: false,
    published_at: "2026-12-20T10:00:00Z",
    html_url: `https://github.com/Tomu-App/app/releases/tag/${tag}`,
    body: "- notes",
    assets: [{ name: apk, size: 1234, browser_download_url: `https://example.com/${apk}` }],
    ...over,
  };
}

const answer = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => Response.json(body, { status }));

describe("pickRelease", () => {
  it("picks the highest published release with an APK", () => {
    const picked = pickRelease([
      gh("v1.2.0"),
      gh("v1.10.0"),
      gh("android-v9.0.0"),
      gh("v0.4.0", { assets: [] }),
    ]);
    expect(picked).toEqual({
      version: "1.10.0",
      versionCode: 11000,
      date: "2026-12-20T10:00:00Z",
      apkUrl: "https://example.com/tomu-1.10.0.apk",
      size: 1234,
      releaseUrl: "https://github.com/Tomu-App/app/releases/tag/v1.10.0",
      notes: "- notes",
    });
  });

  it("ignores drafts, pre-releases and releases without their APK", () => {
    const list = [
      gh("v1.0.0", { draft: true }),
      gh("v1.1.0", { prerelease: true }),
      gh("v2.0.0-rc1"),
      gh("v1.100.0"),
      gh("v1.3.0", { assets: [{ name: "other.apk", size: 1, browser_download_url: "x" }] }),
    ];
    expect(pickRelease(list)).toBeNull();
  });
});

describe("fetchRelease", () => {
  it("asks GitHub with a user agent and, if set, the token", async () => {
    const fetcher = answer([]);
    await fetchRelease(fetcher, "t0k");
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe("https://api.github.com/repos/Tomu-App/app/releases?per_page=100");
    expect(init?.headers).toEqual({
      Accept: "application/vnd.github+json",
      "User-Agent": "tomu-site",
      Authorization: "Bearer t0k",
    });
  });

  it("answers null when there is no release", async () => {
    expect(await fetchRelease(answer([]))).toBeNull();
  });

  // A build must not take a failure for "no release" and publish that.
  it("throws when GitHub does not answer with a list", async () => {
    await expect(fetchRelease(answer({ message: "rate limit" }, 403))).rejects.toThrow("status 403");
    await expect(fetchRelease(answer({}))).rejects.toThrow("status 200");
  });

  it("looks at later pages before saying there is no release", async () => {
    const full = Array.from({ length: 100 }, () => gh("v9.9.9", { draft: true }));
    const fetcher = vi.fn<typeof fetch>(async (url) =>
      Response.json(String(url).endsWith("&page=2") ? [gh("v1.0.0")] : full),
    );
    expect((await fetchRelease(fetcher))?.version).toBe("1.0.0");
  });
});
