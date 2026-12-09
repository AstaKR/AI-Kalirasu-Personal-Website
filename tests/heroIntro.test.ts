import { describe, expect, it } from "vitest";
import { HERO_STEPS, INTRO_KEY, introBootScript, shouldPlayIntro } from "@/lib/heroIntro";
import { profile } from "@/lib/profile";

describe("HERO_STEPS", () => {
  it("lists the 9 brief steps in order within 2.6 s", () => {
    expect(HERO_STEPS.map((s) => s.id)).toEqual([
      "veil", "particles", "illuminate", "portrait", "ring", "name", "copy", "ctas", "orbit",
    ]);
    for (let i = 1; i < HERO_STEPS.length; i++) expect(HERO_STEPS[i].at).toBeGreaterThan(HERO_STEPS[i - 1].at);
    expect(HERO_STEPS.at(-1)!.at).toBeLessThanOrEqual(2.6);
  });
});

describe("shouldPlayIntro", () => {
  it("plays on a first visit with motion allowed", () => {
    expect(shouldPlayIntro({ reduced: false, played: false })).toBe(true);
  });
  it("never plays for reduced-motion users", () => {
    expect(shouldPlayIntro({ reduced: true, played: false })).toBe(false);
  });
  it("does not replay in the same session", () => {
    expect(shouldPlayIntro({ reduced: false, played: true })).toBe(false);
  });
});

describe("introBootScript", () => {
  it("applies the same rule in the inline head script, safely", () => {
    const s = introBootScript();
    expect(INTRO_KEY).toBe("kk-intro");
    expect(s).toContain("kk-intro");
    expect(s).toContain("prefers-reduced-motion: reduce");
    expect(s).toContain("dataset.intro");
    expect(s).toContain("try");
  });
});

describe("hero copy", () => {
  it("uses the approved headline and subtitle verbatim", () => {
    expect(profile.heroHeadline).toBe("I BUILD. I MANAGE. I TRANSFORM TECHNOLOGY.");
    expect(profile.heroSubtitle).toBe("IT Manager | Technology Architect | Founder, LEVELUP SYSTEMS");
  });
});
