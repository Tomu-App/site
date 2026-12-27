import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDb } from "../src/lib/server/db/index";
import { latestRelease, pickRelease } from "../src/lib/server/releases";

const T = 1_800_000_000_000;
const db = getDb(env.DB);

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

async function call(now: number, fetcher: typeof fetch) {
  const deferred: Promise<unknown>[] = [];
  const release = await latestRelease({
    db,
    now,
    fetch: fetcher,
    defer: (p) => deferred.push(p),
  });
  return { release, deferred: Promise.all(deferred) };
}

beforeEach(async () => {
  await env.DB.prepare("delete from release_cache").run();
});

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

describe("latestRelease", () => {
  it("asks GitHub with a user agent and, if set, the token", async () => {
    const fetcher = answer([]);
    await latestRelease({ db, now: T, fetch: fetcher, token: "t0k", defer: () => {} });
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe("https://api.github.com/repos/Tomu-App/app/releases?per_page=100");
    expect(init?.headers).toEqual({
      Accept: "application/vnd.github+json",
      "User-Agent": "tomu-site",
      Authorization: "Bearer t0k",
    });
  });

  it("answers from the cache for 15 minutes", async () => {
    const fetcher = answer([gh("v1.0.0")]);
    await call(T, fetcher);
    const { release } = await call(T + 899_000, fetcher);
    expect(release?.version).toBe("1.0.0");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("serves the old answer and refreshes behind it", async () => {
    await call(T, answer([gh("v1.0.0")]));
    const stale = await call(T + 900_001, answer([gh("v1.1.0")]));
    expect(stale.release?.version).toBe("1.0.0");
    await stale.deferred;
    const next = await call(T + 900_002, answer([]));
    expect(next.release?.version).toBe("1.1.0");
  });

  it("keeps the last good release when GitHub fails", async () => {
    await call(T, answer([gh("v1.0.0")]));
    const failures = [
      answer({ message: "rate limit" }, 403),
      vi.fn<typeof fetch>(async () => {
        throw new Error("down");
      }),
      answer({}),
    ];
    let now = T;
    for (const failure of failures) {
      now += 900_001;
      const { release, deferred } = await call(now, failure);
      await deferred;
      expect(failure).toHaveBeenCalledTimes(1);
      expect(release?.version).toBe("1.0.0");
    }
    expect((await call(now + 1, answer([]))).release?.version).toBe("1.0.0");
  });

  it("does not ask again right after a failure", async () => {
    const fetcher = answer({}, 500);
    expect((await call(T, fetcher)).release).toBeUndefined();
    expect((await call(T + 1000, fetcher)).release).toBeUndefined();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  // "No release" makes an app wait a day, so a failure must not be taken for one.
  it("tells a failure with nothing cached from having no release", async () => {
    expect((await call(T, answer({}, 403))).release).toBeUndefined();
    await (
      await call(T + 900_001, answer([]))
    ).deferred;
    expect((await call(T + 900_002, answer([]))).release).toBeNull();
  });

  it("lets only one of several concurrent requests ask GitHub", async () => {
    const cold = answer([gh("v1.0.0")]);
    await Promise.all([call(T, cold), call(T, cold), call(T, cold)]);
    expect(cold).toHaveBeenCalledTimes(1);

    const stale = answer([gh("v1.1.0")]);
    const calls = await Promise.all([call(T + 900_001, stale), call(T + 900_001, stale)]);
    await Promise.all(calls.map((c) => c.deferred));
    expect(stale).toHaveBeenCalledTimes(1);
  });

  it("does not let a slow older answer overwrite a newer one", async () => {
    let finish = (_: Response) => {};
    const slow = vi.fn<typeof fetch>(() => new Promise((resolve) => (finish = resolve)));
    const first = call(T, slow);
    await vi.waitFor(() => expect(slow).toHaveBeenCalled());
    await (
      await call(T + 900_001, answer([gh("v1.0.0")]))
    ).deferred;
    finish(Response.json([]));
    await first;
    expect((await call(T + 900_002, answer([]))).release?.version).toBe("1.0.0");
  });

  it("looks at later pages before saying there is no release", async () => {
    const full = Array.from({ length: 100 }, () => gh("v9.9.9", { draft: true }));
    const fetcher = vi.fn<typeof fetch>(async (url) =>
      Response.json(String(url).endsWith("&page=2") ? [gh("v1.0.0")] : full),
    );
    expect((await call(T, fetcher)).release?.version).toBe("1.0.0");
  });

  it("forgets a release that was withdrawn", async () => {
    await call(T, answer([gh("v1.0.0")]));
    await (
      await call(T + 900_001, answer([]))
    ).deferred;
    expect((await call(T + 900_002, answer([]))).release).toBeNull();
  });
});
