import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  AllProvidersFailedError,
  NoProviderError,
  ProviderError,
  chatStream,
  createBreaker,
  type Provider,
} from "../lib/ai/index";
import { readConfig } from "../lib/ai/config";
import { parseSSE } from "../lib/ai/providers/huggingface";
import { INTERRUPTED_MARKER } from "../lib/chatProtocol";

const msgs = [{ role: "user" as const, content: "hi" }];
const never = new AbortController().signal;

async function text(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const dec = new TextDecoder();
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return out;
    out += dec.decode(value, { stream: true });
  }
}

function fake(parts: string[], failAfter?: { error: Error }) {
  let calls = 0;
  let lastSignal: AbortSignal | undefined;
  const p: Provider = async function* ({ signal }) {
    calls++;
    lastSignal = signal;
    for (const x of parts) yield x;
    if (failAfter) throw failAfter.error;
  };
  return { p, calls: () => calls, signal: () => lastSignal };
}

const hanging = (): { p: Provider; signal: () => AbortSignal | undefined } => {
  let s: AbortSignal | undefined;
  return {
    p: async function* ({ signal }) {
      s = signal;
      await new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
      yield "late";
    },
    signal: () => s,
  };
};

describe("chatStream fallback", () => {
  const breaker = () => createBreaker(() => Date.UTC(2026, 11, 10, 6, 0));

  it("uses Hugging Face when it answers", async () => {
    const hf = fake(["Hel", "lo"]);
    const groq = fake(["G"]);
    const r = await chatStream({ order: ["hf", "groq"], providers: { hf: hf.p, groq: groq.p }, messages: msgs, signal: never, breaker: breaker() });
    expect(r.provider).toBe("hf");
    expect(await text(r.stream)).toBe("Hello");
    expect(groq.calls()).toBe(0);
  });

  it("falls back to Groq when Hugging Face fails before the first delta", async () => {
    const hf = fake([], { error: new ProviderError(500) });
    const groq = fake(["From groq"]);
    const r = await chatStream({ order: ["hf", "groq"], providers: { hf: hf.p, groq: groq.p }, messages: msgs, signal: never, breaker: breaker() });
    expect(r.provider).toBe("groq");
    expect(await text(r.stream)).toBe("From groq");
  });

  it("skips empty deltas when waiting for the first one", async () => {
    const hf = fake(["", "", "A"]);
    const r = await chatStream({ order: ["hf"], providers: { hf: hf.p }, messages: msgs, signal: never, breaker: breaker() });
    expect(await text(r.stream)).toBe("A");
  });

  it("does not fall back mid-answer; it marks the reply as interrupted", async () => {
    const hf = fake(["A"], { error: new Error("boom") });
    const groq = fake(["G"]);
    const r = await chatStream({ order: ["hf", "groq"], providers: { hf: hf.p, groq: groq.p }, messages: msgs, signal: never, breaker: breaker() });
    expect(r.provider).toBe("hf");
    expect(await text(r.stream)).toBe("A\n\n" + INTERRUPTED_MARKER);
    expect(groq.calls()).toBe(0);
  });

  it("falls back when Hugging Face hangs past the first-byte timeout, and aborts it", async () => {
    const hf = hanging();
    const groq = fake(["G"]);
    const r = await chatStream({ order: ["hf", "groq"], providers: { hf: hf.p, groq: groq.p }, messages: msgs, signal: never, breaker: breaker(), firstByteMs: 20 });
    expect(r.provider).toBe("groq");
    expect(await text(r.stream)).toBe("G");
    expect(hf.signal()?.aborted).toBe(true);
  });

  it("falls back when a provider ends without any text", async () => {
    const hf = fake([]);
    const groq = fake(["G"]);
    const r = await chatStream({ order: ["hf", "groq"], providers: { hf: hf.p, groq: groq.p }, messages: msgs, signal: never, breaker: breaker() });
    expect(r.provider).toBe("groq");
  });

  it("throws NoProviderError with no providers and AllProvidersFailedError when all fail", async () => {
    await expect(chatStream({ order: [], providers: {}, messages: msgs, signal: never, breaker: breaker() })).rejects.toBeInstanceOf(NoProviderError);
    const bad = fake([], { error: new Error("x") });
    await expect(
      chatStream({ order: ["hf", "groq"], providers: { hf: bad.p, groq: bad.p }, messages: msgs, signal: never, breaker: breaker() }),
    ).rejects.toBeInstanceOf(AllProvidersFailedError);
  });

  it("cancels the provider when the visitor disconnects mid-answer", async () => {
    const caller = new AbortController();
    const slow: { signal?: AbortSignal } = {};
    const p: Provider = async function* ({ signal }) {
      slow.signal = signal;
      yield "A";
      await new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
    };
    const r = await chatStream({ order: ["hf"], providers: { hf: p }, messages: msgs, signal: caller.signal, breaker: breaker() });
    const reader = r.stream.getReader();
    await reader.read();
    caller.abort();
    expect(slow.signal?.aborted).toBe(true);
    await reader.cancel();
  });

  it("stream.cancel() aborts the provider", async () => {
    const slow: { signal?: AbortSignal } = {};
    const p: Provider = async function* ({ signal }) {
      slow.signal = signal;
      yield "A";
      await new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
    };
    const r = await chatStream({ order: ["hf"], providers: { hf: p }, messages: msgs, signal: never, breaker: breaker() });
    const reader = r.stream.getReader();
    await reader.read();
    await reader.cancel();
    expect(slow.signal?.aborted).toBe(true);
  });
});

describe("breaker", () => {
  it("skips Hugging Face until IST midnight after a 402", async () => {
    let now = Date.UTC(2026, 11, 10, 6, 0);
    const b = createBreaker(() => now);
    const hf = fake([], { error: new ProviderError(402) });
    const groq = fake(["G"]);
    const run = () => chatStream({ order: ["hf", "groq"], providers: { hf: hf.p, groq: groq.p }, messages: msgs, signal: never, breaker: b });
    expect((await run()).provider).toBe("groq");
    expect((await run()).provider).toBe("groq");
    expect(hf.calls()).toBe(1);
    now = Date.UTC(2026, 11, 10, 18, 29);
    await run();
    expect(hf.calls()).toBe(1);
    now = Date.UTC(2026, 11, 10, 18, 31);
    await run();
    expect(hf.calls()).toBe(2);
  });

  it("skips for 15 minutes after a 429", async () => {
    let now = Date.UTC(2026, 11, 10, 6, 0);
    const b = createBreaker(() => now);
    const hf = fake([], { error: new ProviderError(429) });
    const groq = fake(["G"]);
    const run = () => chatStream({ order: ["hf", "groq"], providers: { hf: hf.p, groq: groq.p }, messages: msgs, signal: never, breaker: b });
    await run();
    now += 14 * 60 * 1000;
    await run();
    expect(hf.calls()).toBe(1);
    now += 2 * 60 * 1000;
    await run();
    expect(hf.calls()).toBe(2);
  });
});

describe("parseSSE", () => {
  it("joins split lines, skips comments and bad JSON, stops at [DONE]", async () => {
    async function* chunks() {
      yield 'data: {"choices":[{"delta":{"content":"Hel';
      yield 'lo"}}]}\n\n';
      yield ": keep-alive\n";
      yield "data: oops\n";
      yield "data: [DONE]\n";
      yield 'data: {"choices":[{"delta":{"content":"after"}}]}\n';
    }
    const out: string[] = [];
    for await (const d of parseSSE(chunks())) out.push(d);
    expect(out).toEqual(["Hello"]);
  });
});

describe("readConfig", () => {
  it("orders providers from the environment", () => {
    expect(readConfig({ GROQ_API_KEY: "k" }).order).toEqual(["groq"]);
    expect(readConfig({ GROQ_API_KEY: "k", HF_TOKEN: "t" }).order).toEqual(["hf", "groq"]);
    expect(readConfig({ GROQ_API_KEY: "k", HF_TOKEN: "t", CHAT_PROVIDER_ORDER: "groq,hf" }).order).toEqual(["groq", "hf"]);
    expect(readConfig({ GROQ_API_KEY: "k", CHAT_PROVIDER_ORDER: "hf,groq" }).order).toEqual(["groq"]);
    expect(readConfig({}).order).toEqual([]);
  });
  it("uses default models and a daily cap of 300", () => {
    const c = readConfig({ GROQ_API_KEY: "k", HF_TOKEN: "t" });
    expect(c.hf?.model).toBe("meta-llama/Llama-3.3-70B-Instruct");
    expect(c.groq?.model).toBe("llama-3.3-70b-versatile");
    expect(c.dailyCap).toBe(300);
    expect(readConfig({ CHAT_DAILY_CAP: "50" }).dailyCap).toBe(50);
  });
});

describe("chat route", () => {
  it("answers 503 with contact details when no provider is configured", async () => {
    delete process.env.GROQ_API_KEY;
    delete process.env.HF_TOKEN;
    const { POST } = await import("../app/api/chat/route");
    const res = await POST(
      new Request("http://x/api/chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hi" }] }) }),
    );
    expect(res.status).toBe(503);
    const body = await res.text();
    expect(body).toContain("WhatsApp (+91 88701 46788)");
    expect(body).toContain("astakr108@gmail.com");
  });
});

describe("secret boundary (source)", () => {
  const root = join(__dirname, "..");
  const files = (dir: string): string[] =>
    readdirSync(join(root, dir)).flatMap((f) => {
      const rel = join(dir, f);
      return statSync(join(root, rel)).isDirectory() ? files(rel) : /\.(ts|tsx)$/.test(f) ? [rel] : [];
    });
  const read = (f: string) => readFileSync(join(root, f), "utf8");
  const importsAi = (src: string) => /from\s+["'][^"']*lib\/ai[/"']/.test(src);

  it("marks secret-reading modules server-only", () => {
    for (const f of ["lib/ai/config.ts", "lib/ai/index.ts", "lib/ai/providers/huggingface.ts", "lib/ai/providers/groq.ts"]) {
      expect(read(f).trimStart().startsWith('import "server-only"'), f).toBe(true);
    }
  });
  it("only the chat route imports lib/ai", () => {
    for (const f of files("components")) expect(importsAi(read(f)), f).toBe(false);
    const appImporters = files("app").filter((f) => importsAi(read(f)));
    expect(appImporters.map((f) => f.replace(/\\/g, "/"))).toEqual(["app/api/chat/route.ts"]);
  });
  it("never exposes keys as public env vars", () => {
    for (const f of [...files("app"), ...files("components"), ...files("lib")]) {
      expect(read(f), f).not.toMatch(/NEXT_PUBLIC_(HF|GROQ)/);
    }
  });
});
