import { describe, expect, it } from "vitest";
import { detectLanguage } from "../lib/ai/language";
import { createDailyCap } from "../lib/ai/guard";
import { buildKnowledge, buildSystemPrompt } from "../lib/ai/knowledge";
import { profile } from "../lib/profile";
import { projects, PUBLISHED_OUTCOMES } from "../lib/projects";

describe("detectLanguage", () => {
  it("detects Tamil script and treats Tanglish as English", () => {
    expect(detectLanguage("கலிராசுவின் அனுபவம் என்ன?")).toBe("ta");
    expect(detectLanguage("What is ASTA Desk?")).toBe("en");
    expect(detectLanguage("Kalirasu enna velai seiraru")).toBe("en");
    expect(detectLanguage("ASTA Desk பற்றி சொல்லுங்கள்")).toBe("ta");
    expect(detectLanguage("")).toBe("en");
  });
});

describe("createDailyCap", () => {
  it("caps per IST day", () => {
    const cap = createDailyCap(2);
    const t = Date.UTC(2026, 11, 10, 6, 0);
    expect(cap(t)).toBe(true);
    expect(cap(t)).toBe(true);
    expect(cap(t)).toBe(false);
    expect(cap(t + 24 * 3600 * 1000)).toBe(true);
  });
  it("resets at IST midnight (18:30 UTC)", () => {
    const cap = createDailyCap(1);
    expect(cap(Date.UTC(2026, 11, 10, 18, 29))).toBe(true);
    expect(cap(Date.UTC(2026, 11, 10, 18, 31))).toBe(true);
    expect(cap(Date.UTC(2026, 11, 10, 18, 40))).toBe(false);
  });
});

describe("knowledge", () => {
  const k = buildKnowledge(profile, projects);
  it("contains every project, the published outcomes and services", () => {
    for (const p of projects) {
      expect(k).toContain(p.name);
      expect(k).toContain(p.intro);
    }
    for (const o of PUBLISHED_OUTCOMES) expect(k).toContain(o);
    for (const s of profile.services) expect(k).toContain(s.title);
    expect(k).not.toContain("Challenge");
  });
  it("sets the reply language and the grounding rules", () => {
    const ta = buildSystemPrompt(k, "ta");
    const en = buildSystemPrompt(k, "en");
    expect(ta).toContain("Tamil script");
    expect(en).not.toContain("Tamil script");
    for (const p of [ta, en]) {
      expect(p).toContain("I don't have that detail here");
      expect(p).toContain("+91 88701 46788");
      expect(p.toLowerCase()).toContain("never give salary");
      expect(p).toContain(k);
    }
  });
});
