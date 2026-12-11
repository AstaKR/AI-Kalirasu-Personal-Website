import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ChatPanel from "../components/chat/ChatPanel";
import { requestBody } from "../components/chat/chatState";
import { buildKnowledge, buildSystemPrompt } from "../lib/ai/knowledge";
import { profile } from "../lib/profile";
import { projects } from "../lib/projects";

const REFUSAL = "I don't have that detail. Please contact Kalirasu on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com).";
const VOICE = "Answer in 2–4 short spoken sentences, no lists.";
const k = buildKnowledge(profile, projects);

describe("assistant brain", () => {
  it("speaks about Kalirasu as his assistant, shown as a fox", () => {
    const p = buildSystemPrompt(k, "en");
    expect(p).toContain("You are Kalirasu's AI assistant on his website, shown as a friendly 3D fox.");
    expect(p).toContain("Speak about him in the third person");
    expect(p).toContain(REFUSAL);
    expect(p).toContain("say he will discuss that directly on WhatsApp (+91 88701 46788)");
    expect(p).not.toContain("first person");
  });
  it("adds the voice-mode line only in voice mode", () => {
    expect(buildSystemPrompt(k, "en", { voice: true })).toContain(VOICE);
    expect(buildSystemPrompt(k, "en")).not.toContain(VOICE);
  });
  it("route errors end with the contacts", async () => {
    delete process.env.GROQ_API_KEY;
    delete process.env.HF_TOKEN;
    const { POST } = await import("../app/api/chat/route");
    const res = await POST(new Request("http://x/api/chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hi" }] }) }));
    expect(await res.text()).toMatch(/reach Kalirasu on WhatsApp \(\+91 88701 46788\) or email \(astakr108@gmail\.com\)\.$/);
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
  it("speaks about him", () => {
    const html = renderToStaticMarkup(<ChatPanel messages={[]} status="idle" onSend={() => {}} onRetry={() => {}} />);
    expect(html).toContain("Ask anything about Kalirasu");
    const widget = readFileSync(join(__dirname, "..", "components/chat/ChatWidget.tsx"), "utf8");
    expect(widget).toContain(">Ask AI Kalirasu<");
    expect(widget).toContain("Answers from his real experience");
    expect(widget).toContain(`aria-label="Chat with Kalirasu's AI assistant"`);
  });
});
