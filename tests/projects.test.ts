import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import About from "@/components/sections/About";
import { profile } from "@/lib/profile";
import { projects, PUBLISHED_OUTCOMES, workHeading } from "@/lib/projects";

// Tags become spaces, which leaves "system ," where bold text meets a comma; close those gaps.
const norm = (s: string) => s.replace(/\s+/g, " ").replace(/ ([,.;:)])/g, "$1").toLowerCase();
const resume = norm(
  readFileSync("../resume/Kalirasu_K_IT_Manager_Resume_2026.html", "utf8")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&"),
);
const prof = norm(JSON.stringify(profile));
const traced = (s: string) => {
  const t = norm(s.replace(/^(OTTO Clothing|Deepam Hospitals|LevelUp Systems): /, "").replace(/\.$/, ""));
  return resume.includes(t) || prof.includes(t);
};

describe("project data", () => {
  it("has the seven projects in spec order", () => {
    expect(projects.map((p) => p.id)).toEqual([
      "asta-desk", "asta-one", "asta-ai-translator", "multi-site-it-infrastructure",
      "retail-it-operations", "networking-and-cybersecurity", "cloud-and-automation",
    ]);
    expect(projects.map((p) => p.name)).toEqual([
      "ASTA Desk", "ASTA One", "ASTA AI Translator", "Multi-site IT infrastructure",
      "Retail IT operations", "Networking and cybersecurity", "Cloud and automation",
    ]);
  });

  it("quotes every intro from the profile and every work line from a source", () => {
    for (const p of projects) {
      expect(prof, p.id).toContain(norm(p.intro));
      expect(p.scope.length, p.id).toBeGreaterThan(0);
      expect(p.work.length, p.id).toBeGreaterThan(0);
      for (const w of p.work) expect(traced(w), `${p.id}: ${w}`).toBe(true);
    }
  });

  it("only shows published outcomes", () => {
    expect(PUBLISHED_OUTCOMES).toEqual([
      "System availability above 99% across 85+ EBO stores and the corporate office",
      "Centralized monitoring with Grafana and Prometheus cut incident response time",
    ]);
    for (const p of projects) for (const o of p.outcomes ?? []) expect(PUBLISHED_OUTCOMES).toContain(o);
    expect(projects.find((p) => p.id === "retail-it-operations")?.outcomes).toEqual([PUBLISHED_OUTCOMES[0]]);
    expect(projects.find((p) => p.id === "cloud-and-automation")?.outcomes).toEqual([PUBLISHED_OUTCOMES[1]]);
  });

  it("has no challenge or screenshot until Kalirasu supplies them", () => {
    for (const p of projects) {
      expect(p.challenge).toBeUndefined();
      expect(p.screenshot).toBeUndefined();
    }
  });

  it("labels the work list by kind", () => {
    expect(projects.map(workHeading)).toEqual([
      "What it does", "What it does", "What it does", "What I did", "What I did", "What I did", "What I did",
    ]);
  });

  it("takes product status, intro and link from profile.products", () => {
    profile.products.forEach((pr, i) => {
      expect(pr.id).toBe(projects[i].id);
      expect(projects[i].status).toBe(pr.status);
      expect(projects[i].intro).toBe(pr.description);
      expect(projects[i].link?.href).toBe(pr.link);
    });
  });
});

describe("About copy", () => {
  it("keeps the heading and facts verbatim", () => {
    expect(profile.aboutHeading).toBe(
      "I keep every branch online, so the people inside can focus on patients and customers.",
    );
    expect(profile.aboutFacts.map((f) => f.value)).toEqual([
      "Chennai, Tamil Nadu",
      "Tamil and English",
      "Diploma in Computer Engg.; B.Sc. CS (pursuing)",
      "Full-time, part-time or freelance",
    ]);
  });

  it("renders the heading and all three paragraphs", () => {
    const out = renderToStaticMarkup(About()).replace(/&#x27;/g, "'");
    expect(out).toContain(profile.aboutHeading);
    for (const p of profile.about) expect(out).toContain(p);
  });
});
