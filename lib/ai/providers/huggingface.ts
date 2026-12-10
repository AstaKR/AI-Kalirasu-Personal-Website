import "server-only";
import { ProviderError, type Provider } from "../errors";

const URL = "https://router.huggingface.co/v1/chat/completions";

/** Parses an OpenAI-style SSE stream into text deltas. */
export async function* parseSSE(chunks: AsyncIterable<string>): AsyncIterable<string> {
  let buf = "";
  for await (const chunk of chunks) {
    buf += chunk;
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).replace(/\r$/, "");
      buf = buf.slice(nl + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const text = JSON.parse(data)?.choices?.[0]?.delta?.content;
        if (typeof text === "string" && text) yield text;
      } catch {
        // skip malformed lines
      }
    }
  }
}

async function* decode(body: ReadableStream<Uint8Array>): AsyncIterable<string> {
  const reader = body.getReader();
  const dec = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      yield dec.decode(value, { stream: true });
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

export function makeHF({ token, model, fetchImpl = fetch }: { token: string; model: string; fetchImpl?: typeof fetch }): Provider {
  return async function* ({ messages, signal }) {
    const res = await fetchImpl(URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, stream: true, temperature: 0.4, max_tokens: 400 }),
      signal,
    });
    if (!res.ok || !res.body) throw new ProviderError(res.status);
    yield* parseSSE(decode(res.body));
  };
}
