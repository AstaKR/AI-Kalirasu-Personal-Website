import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Experience from "@/components/sections/Experience";
import Panels from "@/components/sections/Panels";
import { profile } from "@/lib/profile";
import { css, enclosingAtRules } from "./cssBlocks";

const out = renderToStaticMarkup(<Experience />);
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
const count = (hay: string, needle: string) => hay.split(needle).length - 1;

describe("Experience server markup", () => {
  it("has every role card exactly once", () => {
    const html = decode(out);
    for (const e of profile.experience) expect(count(html, `>${e.role}</h3>`)).toBe(1);
  });
  it("is ready for the pinned stage but never pinned on the server", () => {
    expect(out).toContain("data-pin-root");
    expect(out).toContain("data-pin-stage");
    expect(out).not.toContain("data-pinned");
  });
  it("keeps the period labels and rail out of the accessibility tree", () => {
    expect(out).toMatch(/<aside[^>]*aria-hidden="true"/);
  });
});

describe("pinned stage CSS", () => {
  it("hides inactive cards only on large screens while pinned", () => {
    const sel = "[data-pinned] [data-pin-stage] ol > li:not([data-on])";
    const blocks = enclosingAtRules(css, sel);
    expect(blocks.length).toBeGreaterThan(0);
    blocks.forEach((b) => expect(b.join(" ")).toContain("min-width: 1024px"));
  });
  it("cancels Reveal's hidden state inside the stage", () => {
    expect(css).toMatch(/\[data-pinned\] \[data-reveal\]\s*{[^}]*opacity:\s*1/);
  });
});

describe("scroll depth", () => {
  it("marks the robot glow for depth", () => {
    expect(renderToStaticMarkup(<Panels />)).toContain('data-depth="2"');
  });
});

describe("pinned stage CSS scope", () => {
  it("never targets the highlight bullets nested inside a card", () => {
    expect(css).not.toContain("[data-pin-stage] li:not");
  });
});
