import { describe, expect, it } from "vitest";
import { groqParams } from "../lib/ai/providers/groq";
import { buildKnowledge, buildSystemPrompt } from "../lib/ai/knowledge";
import { profile } from "../lib/profile";
import { projects } from "../lib/projects";

describe("Groq model settings", () => {
  it("gives reasoning models a low reasoning effort and room for their thinking", () => {
    expect(groqParams("openai/gpt-oss-120b")).toEqual({ reasoning_effort: "low", max_completion_tokens: 1200 });
    expect(groqParams("qwen/qwen3.8-27b")).toEqual({ reasoning_effort: "none", max_completion_tokens: 600 });
    expect(groqParams("some-other-model")).toEqual({ max_completion_tokens: 600 });
  });
  it("asks for plain text with no asterisks", () => {
    expect(buildSystemPrompt(buildKnowledge(profile, projects), "en")).toContain("no asterisks");
  });
});
