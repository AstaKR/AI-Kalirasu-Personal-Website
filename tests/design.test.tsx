import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button, buttonClasses, GlassPanel, GlassTile, SectionHeading } from "@/components/design";

const html = (el: React.ReactElement) => renderToStaticMarkup(el);

describe("Button", () => {
  it("renders an internal link without rel/target", () => {
    const out = html(<Button href="#x">Go</Button>);
    expect(out).toMatch(/^<a /);
    expect(out).toContain('href="#x"');
    expect(out).not.toContain("rel=");
    expect(out).not.toContain("target=");
  });

  it("opens external links safely in a new tab", () => {
    const out = html(<Button href="https://example.com" external>Site</Button>);
    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).toContain('target="_blank"');
  });

  it("renders a type=button <button> when there is no href", () => {
    expect(html(<Button>Click</Button>)).toMatch(/^<button type="button"/);
  });

  it("applies variant and size classes", () => {
    const cls = buttonClasses("primary", "lg");
    expect(cls).toContain("btn-primary");
    expect(cls).toContain("btn-lg");
    expect(html(<Button variant="ghost">x</Button>)).toContain("btn-ghost");
  });
});

describe("Glass", () => {
  it("GlassPanel respects the `as` element", () => {
    expect(html(<GlassPanel as="article">x</GlassPanel>)).toMatch(/^<article class="glass/);
  });
  it("GlassTile adds the hover tile class", () => {
    expect(html(<GlassTile>x</GlassTile>)).toContain("glass-tile");
  });
});

describe("SectionHeading", () => {
  it("renders eyebrow and an h2", () => {
    const out = html(<SectionHeading eyebrow="About me" title="Hello" intro="Intro" />);
    expect(out).toContain("About me");
    expect(out).toMatch(/<h2[^>]*>Hello<\/h2>/);
    expect(out).toContain("Intro");
  });
});
