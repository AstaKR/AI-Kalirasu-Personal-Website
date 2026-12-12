import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { profile } from "@/lib/profile";
import { projects } from "@/lib/projects";
import { servicePages, faqJsonLd } from "@/lib/seo";
import { serviceDetails, serviceProof } from "@/lib/serviceDetails";

const allHighlights = [
  ...profile.experience.flatMap((e) => e.highlights),
  ...projects.flatMap((p) => [...p.work, ...(p.outcomes ?? [])]),
];
const known = JSON.stringify(profile) + JSON.stringify(projects);
const banned = /₹|\bRs\.?\s?\d|\bINR\b|\$\d|\bper month\b|\b\d+\s?(days?|weeks?|hours?)\b|24\/7|guarantee/i;

describe("service details", () => {
  for (const p of servicePages()) {
    const d = serviceDetails(p.icon);
    it(`${p.title}: has every section filled`, () => {
      expect(d.audiences).toHaveLength(3);
      expect(d.includes).toHaveLength(6);
      expect(d.steps).toHaveLength(4);
      expect(d.faqs.length).toBeGreaterThanOrEqual(4);
      expect(d.tools.length).toBeGreaterThanOrEqual(3);
    });
    it(`${p.title}: proof is quoted word for word from real experience`, () => {
      const proof = serviceProof(p.icon);
      expect(proof.length).toBeGreaterThanOrEqual(2);
      for (const x of proof) expect(allHighlights, x.text).toContain(x.text);
    });
    it(`${p.title}: a line that names its employer is labelled with it`, () => {
      for (const x of serviceProof(p.icon)) {
        const named = x.text.match(/^([A-Z][A-Za-z. ]+): /)?.[1];
        if (named) expect(x.where).toBe(named);
      }
    });
    it(`${p.title}: tools are only ones already named on the site`, () => {
      for (const t of d.tools) expect(known, t).toContain(t);
    });
    it(`${p.title}: no prices, timelines or promises`, () => {
      const copy = JSON.stringify(d);
      expect(copy).not.toMatch(banned);
    });
  }
});

describe("service page", () => {
  it("renders the new sections and asks the AI about the service", async () => {
    const { default: Page } = await import("@/app/services/[slug]/page");
    const p = servicePages()[1];
    const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ slug: p.slug }) }));
    for (const t of ["Who it’s for", "What’s included", "How it works", "Proof from real work", "Tools I use", "Common questions", "Let’s Build"]) expect(html, t).toContain(t);
    expect(html).toContain("Ask AI about this service");
    expect(html).toContain("Sophos firewalls with site-to-site VPN");
  });
  it("tells search engines about the questions", () => {
    const ld = faqJsonLd(servicePages()[0]);
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity.length).toBeGreaterThanOrEqual(4);
  });
  it("keeps the instant opt-out", () => {
    expect(readFileSync("app/services/[slug]/page.tsx", "utf8")).toMatch(/^export const instant = false;$/m);
  });
});
