import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(f, "utf8");
const css = read("app/globals.css");

describe("operations panels are server HTML with one small interactive part", () => {
  it("Panels is not a client component", () => {
    expect(read("components/sections/Panels.tsx").trimStart().startsWith('"use client"')).toBe(false);
  });
  it("only the question box and chips run in the browser", () => {
    const src = read("components/sections/AskControls.tsx");
    expect(src.trimStart().startsWith('"use client"')).toBe(true);
    expect(src).toContain('id="ask-inline"');
    expect(read("components/sections/Panels.tsx")).toContain("<AskControls");
  });
});

describe("looping hero animations cost nothing on phones or off-screen", () => {
  const mouse = /@media \(prefers-reduced-motion: no-preference\) and \(hover: hover\) and \(pointer: fine\) \{[\s\S]*?\n\}/g;
  const mouseBlocks = (css.match(mouse) ?? []).join("");
  it("the star drift, ring pulse and orbit only run for mouse users", () => {
    for (const a of ["animation: drift", "animation: hero-pulse", "animation: hero-orbit"]) {
      expect(mouseBlocks, a).toContain(a);
      expect(css.replace(mouse, ""), a).not.toContain(a);
    }
  });
  it("they pause when the hero is scrolled out of view", () => {
    expect(css).toMatch(/\[data-offscreen\][^{]*\{[^}]*animation-play-state: paused/);
    expect(read("components/sections/hero/HeroInteractions.tsx")).toContain("data-offscreen");
  });
  it("unused looping classes are gone", () => {
    expect(css).not.toContain(".flow-line");
    expect(css).not.toContain(".marquee");
  });
});
