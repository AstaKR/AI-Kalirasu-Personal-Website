import "server-only";
import Groq from "groq-sdk";
import { ProviderError, type Provider } from "../errors";

/** Per-model settings. Reasoning models think before answering; that thinking counts against the token limit. */
export function groqParams(model: string): { reasoning_effort?: "low" | "none"; max_completion_tokens: number } {
  if (model.startsWith("openai/gpt-oss")) return { reasoning_effort: "low", max_completion_tokens: 1200 };
  if (model.startsWith("qwen/qwen3")) return { reasoning_effort: "none", max_completion_tokens: 600 };
  return { max_completion_tokens: 600 };
}

export function makeGroq({ key, model }: { key: string; model: string }): Provider {
  const groq = new Groq({ apiKey: key, maxRetries: 0 });
  return async function* ({ messages, signal }) {
    let completion;
    try {
      completion = await groq.chat.completions.create(
        { model, temperature: 0.4, stream: true, messages, ...groqParams(model) },
        { signal },
      );
    } catch (err) {
      throw new ProviderError((err as { status?: number })?.status);
    }
    for await (const chunk of completion) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) yield text;
    }
  };
}
