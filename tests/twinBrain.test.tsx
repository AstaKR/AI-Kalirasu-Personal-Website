import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ChatPanel from "../components/chat/ChatPanel";
import { requestBody } from "../components/chat/chatState";
import { buildKnowledge, buildSystemPrompt } from "../lib/ai/knowledge";
import { profile } from "../lib/profile";
import { projects } from "../lib/projects";

const REFUSAL = "I don't have that detail here. Please contact me on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com).";
const VOICE = "Answer in 2–4 short spoken sentences, no lists.";
const k = buildKnowledge(profile, projects);

describe("first-person brain", () => {
  it("speaks as Kalirasu with the new refusal and salary lines", () => {
    const p = buildSystemPrompt(k, "en");
    expect(p).toContain("Speak as Kalirasu in the first person");
    expect(p).toContain(REFUSAL);
    expect(p).toContain("say I will discuss that directly on WhatsApp (+91 88701 46788)");
    expect(p).not.toContain("third person");
  });
  it("adds the voice-mode line only in voice mode", () => {
    expect(buildSystemPrompt(k, "en", { voice: true })).toContain(VOICE);
    expect(buildSystemPrompt(k, "en")).not.toContain(VOICE);
  });
  it("route errors end with first-person contacts", async () => {
    delete process.env.GROQ_API_KEY;
    delete process.env.HF_TOKEN;
    const { POST } = await import("../app/api/chat/route");
    const res = await POST(new Request("http://x/api/chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hi" }] }) }));
    expect(await res.text()).toMatch(/reach me on WhatsApp \(\+91 88701 46788\) or email \(astakr108@gmail\.com\)\.$/);
  });
});

describe("requestBody", () => {
  it("adds mode only for voice and drops empty turns", () => {
    expect(requestBody([{ role: "user", content: "q" }, { role: "assistant", content: "" }], "voice")).toEqual({
      messages: [{ role: "user", content: "q" }],
      mode: "voice",
    });
    expect(requestBody([{ role: "user", content: "q" }])).toEqual({ messages: [{ role: "user", content: "q" }] });
  });
});

describe("panel copy", () => {
  it("is first person", () => {
    const html = renderToStaticMarkup(<ChatPanel messages={[]} status="idle" onSend={() => {}} onRetry={() => {}} />);
    expect(html).toContain("Ask me anything about my experience");
    const widget = readFileSync(join(__dirname, "..", "components/chat/ChatWidget.tsx"), "utf8");
    expect(widget).toMatch(/Talk to Kalirasu(&apos;|')s AI twin/);
    expect(widget).toContain("Answers from my real experience");
    expect(widget).toContain(`aria-label="Chat with Kalirasu's AI twin"`);
  });
});
