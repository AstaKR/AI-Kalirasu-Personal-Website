import { describe, expect, it } from "vitest";
import { chatReducer, initialChat } from "../components/chat/chatState";
import { chatStream, createBreaker, ProviderError, type Provider } from "../lib/ai/index";
import { MAX_CHARS, sanitizeMessages } from "../lib/ai/guard";
import { buildKnowledge, buildSystemPrompt } from "../lib/ai/knowledge";
import { profile } from "../lib/profile";
import { projects } from "../lib/projects";

describe("review fixes (Stage 6)", () => {
  it("Retry works on an interrupted answer restored after a reload", () => {
    const loaded = chatReducer(initialChat, {
      type: "load",
      messages: [
        { role: "user", content: "q" },
        { role: "assistant", content: "Part\n\n(The AI was interrupted. Please try again.)", error: true },
      ],
    });
    expect(loaded.status).toBe("error");
    const r = chatReducer(loaded, { type: "retry" });
    expect(r.status).toBe("loading");
    expect(r.messages).toEqual([{ role: "user", content: "q" }, { role: "assistant", content: "" }]);
  });

  it("a Groq 429 does not pause Groq for later visitors", async () => {
    let calls = 0;
    const groq: Provider = async function* () {
      calls++;
      throw new ProviderError(429);
    };
    const breaker = createBreaker(() => Date.UTC(2026, 11, 10, 6, 0));
    const run = () =>
      chatStream({ order: ["groq"], providers: { groq }, messages: [{ role: "user", content: "hi" }], signal: new AbortController().signal, breaker }).catch(() => {});
    await run();
    await run();
    expect(calls).toBe(2);
  });

  it("a long earlier answer does not block the next question", () => {
    const long = "a".repeat(2500);
    const out = sanitizeMessages([
      { role: "user", content: "q1" },
      { role: "assistant", content: long },
      { role: "user", content: "q2" },
    ]);
    expect(out).not.toBeNull();
    expect(out![1].content.length).toBe(2000);
    expect(sanitizeMessages([{ role: "user", content: "a".repeat(MAX_CHARS + 1) }])).toBeNull();
  });

  it("salary refusals give contacts, and Tamil keeps the contact details unchanged", () => {
    const k = buildKnowledge(profile, projects);
    const en = buildSystemPrompt(k, "en");
    const salaryRule = en.split("\n").find((l) => l.includes("Never give salary"))!;
    expect(salaryRule).toContain("+91 88701 46788");
    expect(salaryRule).toContain("astakr108@gmail.com");
    expect(buildSystemPrompt(k, "ta")).toContain("keep the phone number and email exactly as written");
  });
});
