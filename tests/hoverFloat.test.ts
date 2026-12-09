import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { css, enclosingAtRules } from "./cssBlocks";

const root = join(__dirname, "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
function files(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((n) => {
    const p = join(dir, n);
    return statSync(join(root, p)).isDirectory() ? files(p) : /\.(tsx?|css)$/.test(n) ? [p] : [];
  });
}

describe("touch-safe hover", () => {
  for (const sel of [".glass-tile:hover", ".btn-primary:hover", ".btn-secondary:hover", ".btn-ghost:hover"]) {
    it(`${sel} only applies on hover-capable devices`, () => {
      const blocks = enclosingAtRules(css, sel);
      expect(blocks.length).toBeGreaterThan(0);
      blocks.forEach((b) => expect(b.join(" ")).toContain("hover: hover"));
    });
  }
});

describe("floating panels", () => {
  it("the old phone-floating .floaty is gone", () => {
    const hits = [...files("app"), ...files("components")].filter((f) => read(f).includes("floaty"));
    expect(hits).toEqual([]);
  });
  it("float-soft runs only with motion on, hover and a fine pointer", () => {
    const blocks = enclosingAtRules(css, ".float-soft {");
    expect(blocks.length).toBe(1);
    const cond = blocks[0].join(" ");
    expect(cond).toContain("prefers-reduced-motion: no-preference");
    expect(cond).toContain("hover: hover");
    expect(cond).toContain("pointer: fine");
  });
  it("moves at most 6 px over at least 5 s", () => {
    const kf = css.match(/@keyframes float-soft\s*{([\s\S]*?)}\s*}/)![1];
    const px = [...kf.matchAll(/translateY\((-?\d+(?:\.\d+)?)px\)/g)].map((m) => Math.abs(Number(m[1])));
    expect(Math.max(...px)).toBeLessThanOrEqual(6);
    const dur = Number(css.match(/\.float-soft\s*{[^}]*animation:\s*float-soft\s+(\d+(?:\.\d+)?)s/)![1]);
    expect(dur).toBeGreaterThanOrEqual(5);
  });
  it("panels and hero badges use it", () => {
    expect(read("components/sections/Panels.tsx")).toContain("float-soft");
    expect(read("components/sections/hero/HeroPlate.tsx")).toContain("float-soft");
  });
  it("Panels no longer renders a framer entrance that hides content in the server HTML", () => {
    expect(read("components/sections/Panels.tsx")).not.toMatch(/initial=\{\{\s*opacity:\s*0/);
  });
});

describe("hover glow", () => {
  it("is mounted once on the page", () => {
    expect(read("app/page.tsx")).toMatch(/<HoverGlow\s*\/>/);
  });
  it("draws only on hover-capable devices", () => {
    const blocks = enclosingAtRules(css, "[data-glow-on]");
    expect(blocks.length).toBeGreaterThan(0);
    blocks.forEach((b) => expect(b.join(" ")).toContain("hover: hover"));
  });
});

describe("anchor offset without Lenis", () => {
  it("sections keep clear of the fixed header when the browser jumps natively (menu open, reduced motion)", () => {
    expect(css).toMatch(/section\[id\][^{]*{[^}]*scroll-margin-top:\s*72px/);
  });
  it("the chat lock follows the phone breakpoint while open", () => {
    const chat = readFileSync(join(root, "components/chat/ChatWidget.tsx"), "utf8");
    expect(chat).toMatch(/addEventListener\("change"/);
    expect(chat).toContain("syncLock");
  });
});
