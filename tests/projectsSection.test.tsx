import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Projects from "@/components/sections/Projects";
import Products from "@/components/sections/Products";
import { navItems } from "@/components/nav";
import { projects, PUBLISHED_OUTCOMES } from "@/lib/projects";

const dec = (s: string) => s.replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
const html = dec(renderToStaticMarkup(Projects()));
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

describe("Projects switcher markup", () => {
  it("renders 7 tabs and 7 panels, all text in the HTML", () => {
    expect(count(html, /role="tab"/g)).toBe(7);
    expect(count(html, /role="tabpanel"/g)).toBe(7);
    for (const p of projects) {
      expect(html).toContain(`id="projects-${p.id}"`);
      expect(html).toContain(`aria-controls="projects-${p.id}"`);
      expect(html).toContain(p.intro);
      for (const w of p.work) expect(html).toContain(w);
    }
  });

  it("shows exactly the first panel and uses roving tabindex", () => {
    const panels = html.match(/<article[^>]*role="tabpanel"[^>]*>/g) ?? [];
    expect(panels.filter((t) => !/\shidden=""/.test(t))).toHaveLength(1);
    expect(panels[0]).not.toMatch(/\shidden=""/);
    const tabs = html.match(/<button[^>]*role="tab"[^>]*>/g) ?? [];
    expect(tabs[0]).toContain('aria-selected="true"');
    expect(tabs[0]).toContain('tabindex="0"');
    for (const t of tabs.slice(1)) {
      expect(t).toContain('aria-selected="false"');
      expect(t).toContain('tabindex="-1"');
    }
  });

  it("omits empty sections and labels work lists by kind", () => {
    expect(html).not.toContain("Challenge");
    expect(count(html, /What it does/g)).toBe(3);
    expect(count(html, /What I did/g)).toBe(4);
    for (const o of PUBLISHED_OUTCOMES) expect(html).toContain(o);
  });

  it("asks the AI with the project prompt", () => {
    expect(html).toContain("data-project-tabs");
  });
});

describe("wiring", () => {
  it("noscript shows every panel and hides the tablist", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout).toContain("[data-project-tabs]{display:none!important}");
    expect(layout).toContain("[data-project-panel][hidden]{display:block!important}");
  });

  it("points nav Projects at #projects and gives LevelUp a rail entry", () => {
    expect(navItems.find((n) => n.label === "Projects")?.id).toBe("projects");
    const rail = readFileSync("components/SideRail.tsx", "utf8");
    expect(rail).toMatch(/id: "products", label: "LevelUp"/);
    expect(rail).toMatch(/id: "projects", label: "Projects"/);
  });

  it("renders Projects right after Experience", () => {
    const page = readFileSync("app/page.tsx", "utf8");
    expect(page).toMatch(/<Experience \/>\s*<Projects \/>/);
  });

  it("links each product tile to its showcase and keeps the LevelUp phrase", () => {
    const out = dec(renderToStaticMarkup(Products()));
    for (const id of ["asta-desk", "asta-one", "asta-ai-translator"]) expect(out).toContain(`href="#projects-${id}"`);
    expect(out).toContain("software and IT services company for healthcare, retail and SMB clients");
  });
});
