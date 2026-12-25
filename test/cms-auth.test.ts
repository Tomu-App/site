import { afterEach, describe, expect, it, vi } from "vitest";
import { authorizeUrl, callbackHtml, exchangeCode } from "../src/lib/server/cms-auth.js";

afterEach(() => vi.unstubAllGlobals());

describe("cms auth", () => {
  it("builds the GitHub authorize URL", () => {
    const url = new URL(authorizeUrl("id", "https://tomu.foo", "s"));
    expect(Object.fromEntries(url.searchParams)).toEqual({
      client_id: "id",
      scope: "public_repo",
      state: "s",
      redirect_uri: "https://tomu.foo/api/cms/callback",
    });
  });

  it("escapes the payload and only posts to the own origin", () => {
    expect(callbackHtml("https://tomu.foo", { error: "</script>" })).toContain("\\u003c/script>");
    const ok = callbackHtml("https://tomu.foo", { token: "t" });
    expect(ok).toContain("authorization:github:");
    expect(ok).not.toContain('"*"');
  });

  it("returns the token or throws GitHub's error", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ access_token: "t" }));
    await expect(exchangeCode("id", "secret", "code")).resolves.toBe("t");
    vi.stubGlobal("fetch", async () => Response.json({ error_description: "bad code" }));
    await expect(exchangeCode("id", "secret", "code")).rejects.toThrow("bad code");
  });
});
