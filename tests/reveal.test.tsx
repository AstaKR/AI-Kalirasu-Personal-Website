import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Section, SectionHeading } from "@/components/design";
import { MagneticButton } from "@/components/design/MagneticButton";
import { RevealWords } from "@/components/motion/RevealWords";
import { css, enclosingAtRules } from "./cssBlocks";

const html = (el: React.ReactElement) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

describe("RevealWords", () => {
  const out = html(<RevealWords as="h2" text="From lab PCs" />);
  it("renders the text once, with no hidden duplicate", () => {
    expect(text(out)).toBe("From lab PCs");
    expect(out).not.toContain("sr-only");
    expect(out).not.toContain("aria-hidden");
    expect(out).not.toMatch(/opacity/);
  });
  it("staggers each word through a CSS variable", () => {
    expect(out).toContain("--d:0s");
    expect(out).toContain("--d:0.06s");
    expect(out).toContain("--d:0.12s");
  });
  it("hides words only when motion is allowed", () => {
    const blocks = enclosingAtRules(css, "[data-reveal-words]:not([data-shown]) .rw");
    expect(blocks.length).toBeGreaterThan(0);
    blocks.forEach((b) => expect(b.join(" ")).toContain("prefers-reduced-motion: no-preference"));
  });
});

describe("SectionHeading and Section", () => {
  it("uses word reveals for plain-string titles only", () => {
    expect(html(<SectionHeading eyebrow="E" title="Plain title" />)).toContain("data-reveal-words");
    expect(html(<SectionHeading eyebrow="E" title={<>Rich <em>title</em></>} />)).not.toContain("data-reveal-words");
  });
  it("draws a seam at the top of each section", () => {
    expect(html(<Section id="x">c</Section>)).toContain("section-seam");
  });
  it("noscript shows word reveals and seams", () => {
    const layout = readFileSync(join(__dirname, "..", "app", "layout.tsx"), "utf8");
    expect(layout).toMatch(/noscript[\s\S]*data-reveal-words[\s\S]*section-seam/);
  });
});

describe("MagneticButton", () => {
  it("always renders the same wrapper on the server", () => {
    const out = html(<MagneticButton href="#a">Go</MagneticButton>);
    expect(out).toMatch(/^<span class="inline-flex[ "]/);
    expect(out).toContain('href="#a"');
  });
});

describe("motion index", () => {
  it("no longer exports the framer RevealText", () => {
    const idx = readFileSync(join(__dirname, "..", "components", "motion", "index.ts"), "utf8");
    expect(idx).not.toContain("RevealText");
  });
});

describe("SectionHeading with a fragment of plain text", () => {
  it("still uses word reveals, since the real section titles are written as <>text</>", () => {
    expect(html(<SectionHeading eyebrow="E" title={<>From 100 lab PCs to 14 hospitals</>} />)).toContain("data-reveal-words");
    expect(html(<SectionHeading eyebrow="E" title={<>I don&apos;t just run software</>} />)).toContain("data-reveal-words");
  });
});
