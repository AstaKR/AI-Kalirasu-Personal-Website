import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "../lib/contrast";

const css = readFileSync(join(__dirname, "..", "app", "globals.css"), "utf8");

function token(name: string): string {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token --color-${name} missing`);
  return m[1].toUpperCase();
}

describe("brand tokens", () => {
  it("match the brief palette exactly", () => {
    expect(token("bg")).toBe("#050B18");
    expect(token("navy")).toBe("#0A142E");
    expect(token("blue")).toBe("#1565FF");
    expect(token("cyan")).toBe("#19B6FF");
    expect(token("snow")).toBe("#F5F8FF");
    expect(token("mist")).toBe("#9DB0D3");
    expect(token("ok")).toBe("#34D399");
  });

  it("meet WCAG contrast for every text pair we use", () => {
    expect(contrastRatio(token("snow"), token("bg"))).toBeGreaterThanOrEqual(15);
    expect(contrastRatio(token("mist"), token("bg"))).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(token("cyan"), token("bg"))).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(token("snow"), token("blue"))).toBeGreaterThanOrEqual(4.5);
  });

  it("only blurs glass on desktop (no backdrop-filter outside the fine-pointer media query)", () => {
    const desktop = /@media \(min-width: 768px\) and \(pointer: fine\) \{[\s\S]*?\n\}/g;
    const blocks = css.match(desktop) ?? [];
    expect(blocks.join("")).toContain("backdrop-filter");
    expect(css.replace(desktop, "")).not.toMatch(/backdrop-filter/);
  });
});

describe("primary button", () => {
  it("keeps white text at >= 4.5:1 over every gradient stop", () => {
    const rule = css.match(/\.btn-primary \{[\s\S]*?\}/)?.[0] ?? "";
    const stops = rule.match(/linear-gradient\([^)]*\)/)?.[0].match(/#[0-9a-fA-F]{6}/g) ?? [];
    expect(stops.length).toBeGreaterThanOrEqual(2);
    for (const s of stops) expect(contrastRatio(token("snow"), s), s).toBeGreaterThanOrEqual(4.5);
  });
});

describe("Reveal", () => {
  it("hides content with CSS only when motion is allowed, and shows it without JS", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*\[data-reveal\]/);
  });
});

describe("component classes", () => {
  it("live in @layer components so utilities like `hidden` still override them", () => {
    const layer = css.match(/@layer components \{[\s\S]*?\n\}/)?.[0] ?? "";
    for (const cls of [".btn {", ".btn-primary {", ".glass {", ".glass-tile {"]) {
      expect(layer, cls).toContain(cls);
    }
    const outside = css.replace(/@layer components \{[\s\S]*?\n\}/, "");
    expect(outside).not.toMatch(/^\.btn \{/m);
  });
});

describe("contrastRatio", () => {
  it("is 21 for black on white and symmetric", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 1);
  });
});
