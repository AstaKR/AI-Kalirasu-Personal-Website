import { describe, expect, it } from "vitest";
import { buildKnowledge, buildSystemPrompt } from "@/lib/ai/knowledge";
import { profile } from "@/lib/profile";
import { projects } from "@/lib/projects";

const k = buildKnowledge(profile, projects);

describe("99%+ is only ever an OTTO figure", () => {
  it("every line that mentions 99% also names OTTO", () => {
    const lines = k.split("\n").filter((l) => l.includes("99%"));
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l, l).toMatch(/OTTO/);
  });
  it("the key-numbers entry says it belongs to OTTO alone", () => {
    expect(k).toContain("99%+ Retail store uptime (OTTO Clothing Pvt. Ltd. only; not a figure for any other employer)");
  });
  it("the rules say to keep each employer's numbers in its own sentence", () => {
    expect(buildSystemPrompt(k, "en")).toContain(
      "never list numbers from different employers in one sentence",
    );
  });
});
