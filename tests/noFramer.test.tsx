import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { easeOutQuart, pageProgress, sectionProgress } from "../lib/scrollMath";
import Counter from "../components/sections/Counter";
import { MagneticButton } from "../components/design/MagneticButton";

const root = join(__dirname, "..");
const files = (dir: string): string[] =>
  readdirSync(join(root, dir)).flatMap((f) => {
    const rel = join(dir, f);
    return statSync(join(root, rel)).isDirectory() ? files(rel) : /\.(ts|tsx)$/.test(f) ? [rel] : [];
  });
const read = (f: string) => readFileSync(join(root, f), "utf8");

describe("one animation system: framer-motion is gone", () => {
  it("is not a dependency", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.dependencies["framer-motion"]).toBeUndefined();
  });
  it("is not imported anywhere", () => {
    const users = [...files("app"), ...files("components"), ...files("lib")].filter((f) => read(f).includes("framer-motion"));
    expect(users).toEqual([]);
  });
});

describe("scroll math", () => {
  it("page progress runs 0 → 1 over the scrollable height", () => {
    expect(pageProgress(0, 3000, 1000)).toBe(0);
    expect(pageProgress(1000, 3000, 1000)).toBe(0.5);
    expect(pageProgress(5000, 3000, 1000)).toBe(1);
    expect(pageProgress(0, 800, 1000)).toBe(0);
  });
  it("section progress starts when its top reaches 75% and ends when its bottom reaches 60% of the screen", () => {
    expect(sectionProgress(750, 1000, 1000)).toBe(0);
    expect(sectionProgress(900, 1000, 1000)).toBe(0);
    expect(sectionProgress(600 - 1000, 1000, 1000)).toBe(1);
    expect(sectionProgress(750 - 575, 1000, 1000)).toBeCloseTo(0.5);
  });
  it("count-up easing starts fast and lands exactly", () => {
    expect(easeOutQuart(0)).toBe(0);
    expect(easeOutQuart(1)).toBe(1);
    expect(easeOutQuart(0.5)).toBeGreaterThan(0.9);
  });
});

describe("replacements keep their behaviour", () => {
  it("counter still puts the real number in the server HTML", () => {
    const html = renderToStaticMarkup(<Counter value={85} suffix="+" />);
    expect(html).toContain("85+");
  });
  it("magnetic button still renders its button inside a wrapper", () => {
    const html = renderToStaticMarkup(<MagneticButton href="#x">Go</MagneticButton>);
    expect(html).toMatch(/<span class="inline-flex[^"]*"[^>]*><a[^>]*href="#x"/);
  });
  it("chat, launcher and menu enter with CSS animations", () => {
    expect(read("components/chat/ChatWidget.tsx")).toContain("anim-panel-in");
    expect(read("components/chat/ChatWidget.tsx")).toContain("anim-pop-in");
    expect(read("components/Navbar.tsx")).toContain("anim-fade-in");
    expect(read("components/Navbar.tsx")).toContain("anim-slide-in");
    const css = read("app/globals.css");
    for (const k of ["panel-in", "pop-in", "fade-in", "slide-in", "dot-pulse"]) expect(css).toContain(`@keyframes ${k}`);
  });
});
