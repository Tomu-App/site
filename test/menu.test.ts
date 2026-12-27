import { describe, expect, it } from "vitest";
import { clickMenu, enterMenu, leaveMenu, type Menu } from "../src/lib/menu.ts";

const closed: Menu = { open: false, byHover: false };

describe("nav menu", () => {
  it("opens on hover and closes when the pointer leaves", () => {
    const hovered = enterMenu(closed);
    expect(hovered).toEqual({ open: true, byHover: true });
    expect(leaveMenu(hovered)).toEqual(closed);
  });

  it("stays open after a click on a hovered menu, and the next click closes it", () => {
    const pinned = clickMenu(enterMenu(closed));
    expect(pinned).toEqual({ open: true, byHover: false });
    expect(leaveMenu(pinned)).toBe(pinned);
    expect(enterMenu(pinned)).toBe(pinned);
    expect(clickMenu(pinned)).toEqual(closed);
  });

  it("toggles by click alone, as with touch or a keyboard", () => {
    const opened = clickMenu(closed);
    expect(opened).toEqual({ open: true, byHover: false });
    expect(clickMenu(opened)).toEqual(closed);
  });
});
