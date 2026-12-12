import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";
import { profile } from "@/lib/profile";

const css = readFileSync("app/globals.css", "utf8");
const read = (f: string) => readFileSync(f, "utf8");

describe("sunset button", () => {
  it("uses dark text that stays readable on every gradient stop", () => {
    const rule = css.match(/\.btn-sunset \{[\s\S]*?\}/)?.[0] ?? "";
    const text = rule.match(/color: (#[0-9A-Fa-f]{6})/)?.[1] ?? "";
    const stops = rule.match(/linear-gradient\([^)]*\)/)?.[0].match(/#[0-9a-fA-F]{6}/g) ?? [];
    expect(stops.length).toBeGreaterThanOrEqual(2);
    for (const s of stops) expect(contrastRatio(text, s), s).toBeGreaterThanOrEqual(4.5);
  });
});

describe("hero", () => {
  it("leads with the new headline and keeps the name for search engines", async () => {
    const { default: Hero } = await import("@/components/sections/Hero");
    const html = renderToStaticMarkup(<Hero />);
    const plain = html.replace(/<[^>]+>/g, "").replace(/\u00a0/g, " ");
    expect(plain).toContain("I Build Technology");
    expect(plain).toContain("Businesses Moving.");
    expect(html).toContain(profile.name);
    expect(html).toContain('href="#projects"');
    expect(html).toContain(profile.contact.resume);
  });
});

describe("stats bar", () => {
  it("shows years, branches, outlets and the number of real products", async () => {
    const { default: Stats } = await import("@/components/sections/Stats");
    const html = renderToStaticMarkup(<Stats />);
    for (const t of ["Years Experience", "Hospital Branches", "Retail Outlets", "Software Products"]) expect(html).toContain(t);
    expect(html).toContain(String(profile.products.length));
  });
});

describe("journey", () => {
  it("uses the real roles, oldest first, ending with Founder", async () => {
    const { journeySteps } = await import("@/components/sections/Journey");
    const titles = journeySteps().map((s) => s.title);
    expect(titles[0]).toBe("Lab Technician");
    expect(titles.at(-1)).toBe("Founder");
    expect(titles).toContain("IT Manager");
    expect(titles).not.toContain("System Administrator");
  });
});

describe("showcase panels", () => {
  it("has no hospital building and keeps the operations status", async () => {
    const { default: Panels } = await import("@/components/sections/Panels");
    const html = renderToStaticMarkup(<Panels />);
    expect(html).not.toMatch(/hospital building/i);
    for (const t of ["Healthcare IT Operations", "Retail IT Operations", "Software &amp; Products", "Technology Across", "A Decade of", "My Technology Products", "Let’s Build", "Chat with AI Kalirasu"]) expect(html, t).toContain(t);
    for (const p of profile.products) expect(html).toContain(p.name);
    expect(html).toContain("Synology NAS");
  });
});

describe("SEO: products", () => {
  it("each product is a SoftwareApplication in the page data", async () => {
    const { productsJsonLd } = await import("@/lib/seo");
    const ld = productsJsonLd("https://example.com");
    expect(ld["@graph"].map((p: { name: string }) => p.name)).toEqual(profile.products.map((p) => p.name));
    expect(ld["@graph"][0]["@type"]).toBe("SoftwareApplication");
  });
});

describe("header", () => {
  it("has the new links and a Let's Connect button", () => {
    const nav = read("components/nav.ts");
    for (const l of ["Products", "AI Kalirasu"]) expect(nav).toContain(`label: "${l}"`);
    expect(read("components/Navbar.tsx")).toContain("Let’s Connect");
  });
});
