import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SMOOTH_SCROLL_MEDIA } from "../components/motion/engine/smoothScrollMedia";

describe("smooth scrolling only where it helps", () => {
  it("runs only for a mouse (fine pointer with hover) and never with reduced motion", () => {
    expect(SMOOTH_SCROLL_MEDIA).toBe("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  });
  it("loads Lenis on demand instead of in the first download", () => {
    const src = readFileSync("components/motion/engine/SmoothScroll.tsx", "utf8");
    expect(src).not.toMatch(/^import Lenis from "lenis"/m);
    expect(src).toContain('import("lenis")');
    expect(src).toContain("SMOOTH_SCROLL_MEDIA");
  });
});
