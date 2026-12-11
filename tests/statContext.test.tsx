import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Stats from "../components/sections/Stats";
import Panels from "../components/sections/Panels";
import { buildKnowledge } from "../lib/ai/knowledge";
import { profile } from "../lib/profile";
import { projects } from "../lib/projects";

// 99%+ was measured across OTTO's 85+ retail stores. It must never read as a general or hospital claim.
describe("99%+ uptime always says where it comes from", () => {
  it("stats row labels it as OTTO retail uptime", () => {
    const html = renderToStaticMarkup(<Stats />);
    expect(html).toContain("Retail uptime (OTTO)");
    expect(html).not.toMatch(/>Availability</);
  });
  it("operations panel ties it to OTTO's retail stores", () => {
    const html = renderToStaticMarkup(<Panels />);
    expect(html).toContain("Retail uptime");
    expect(html).toContain("OTTO, 85+ stores");
    expect(html).not.toContain("uptime standard");
    expect(html).not.toContain("Systems online");
  });
  it("the AI's knowledge names OTTO with the figure", () => {
    const k = buildKnowledge(profile, projects);
    expect(k).toContain("99%+ Retail store uptime (OTTO Clothing Pvt. Ltd. only");
  });
});
