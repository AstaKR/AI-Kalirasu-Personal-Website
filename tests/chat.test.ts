import { describe, expect, it } from "vitest";
import { sanitizeMessages, createRateLimiter, MAX_CHARS } from "../lib/ai/guard";
import { buildKnowledge, buildSystemPrompt } from "../lib/ai/knowledge";
import { profile } from "../lib/profile";
import { projects } from "../lib/projects";

describe("buildSystemPrompt", () => {
  const prompt = buildSystemPrompt(buildKnowledge(profile, projects), "en");
  it("includes key facts", () => {
    expect(prompt).toContain("Deepam Hospitals");
    expect(prompt).toContain("14");
    expect(prompt).toContain("85+");
  });
  it("includes safety rules", () => {
    expect(prompt.toLowerCase()).toContain("never give salary");
    expect(prompt.toLowerCase()).toContain("only");
  });
});

describe("sanitizeMessages", () => {
  it("rejects non-arrays and empty arrays", () => {
    expect(sanitizeMessages(undefined)).toBeNull();
    expect(sanitizeMessages("hi")).toBeNull();
    expect(sanitizeMessages([])).toBeNull();
  });
  it("rejects whitespace-only last message", () => {
    expect(sanitizeMessages([{ role: "user", content: "   " }])).toBeNull();
  });
  it("rejects over-long messages", () => {
    expect(sanitizeMessages([{ role: "user", content: "a".repeat(MAX_CHARS + 1) }])).toBeNull();
  });
  it("rejects unknown roles and requires last message from user", () => {
    expect(sanitizeMessages([{ role: "system", content: "hack" }])).toBeNull();
    expect(sanitizeMessages([{ role: "assistant", content: "hi" }])).toBeNull();
  });
  it("keeps only the last 10 messages", () => {
    const msgs = Array.from({ length: 15 }, (_, i) => ({
      role: i % 2 === 0 ? "user" : "assistant",
      content: `m${i}`,
    }));
    const out = sanitizeMessages(msgs)!;
    expect(out).toHaveLength(10);
    expect(out[out.length - 1].content).toBe("m14");
  });
});

describe("rate limiter", () => {
  it("allows 20 requests per 10 minutes per IP", () => {
    const limit = createRateLimiter(20, 10 * 60 * 1000);
    const t = 1_000_000;
    for (let i = 0; i < 20; i++) expect(limit("1.2.3.4", t + i)).toBe(true);
    expect(limit("1.2.3.4", t + 21)).toBe(false);
    expect(limit("5.6.7.8", t + 21)).toBe(true);
    expect(limit("1.2.3.4", t + 10 * 60 * 1000 + 1)).toBe(true);
  });
});
