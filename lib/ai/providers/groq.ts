import "server-only";
import Groq from "groq-sdk";
import { ProviderError, type Provider } from "../errors";

export function makeGroq({ key, model }: { key: string; model: string }): Provider {
  const groq = new Groq({ apiKey: key, maxRetries: 0 });
  return async function* ({ messages, signal }) {
    let completion;
    try {
      completion = await groq.chat.completions.create(
        { model, temperature: 0.4, max_tokens: 400, stream: true, messages },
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
