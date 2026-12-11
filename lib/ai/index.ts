import "server-only";
// The chat service: tries providers in order and falls back only before the first word arrives.
import { INTERRUPTED_MARKER } from "../chatProtocol";
import type { AiConfig, ProviderId } from "./config";
import { AllProvidersFailedError, NoProviderError, ProviderError, type Provider, type ProviderMessage } from "./errors";
import { nextIstMidnight } from "./guard";
import { makeGroq } from "./providers/groq";
import { makeHF } from "./providers/huggingface";

export { AllProvidersFailedError, NoProviderError, ProviderError, type Provider } from "./errors";
export { readConfig, type AiConfig, type ProviderId } from "./config";

export type Breaker = { trip(id: ProviderId, status?: number): void; isOpen(id: ProviderId): boolean };

/** Pauses a provider: out of credit or bad token → until IST midnight; rate-limited → 15 minutes. */
export function createBreaker(now: () => number = Date.now): Breaker {
  const until = new Map<ProviderId, number>();
  return {
    trip(id, status) {
      const t = now();
      if (status === 401 || status === 402 || status === 403) until.set(id, nextIstMidnight(t));
      else if (status === 429) until.set(id, t + 15 * 60 * 1000);
    },
    isOpen(id) {
      return (until.get(id) ?? 0) > now();
    },
  };
}

export function providersFrom(config: AiConfig): Partial<Record<ProviderId, Provider>> {
  return {
    ...(config.hf ? { hf: makeHF(config.hf) } : {}),
    ...(config.groq ? { groq: makeGroq(config.groq) } : {}),
  };
}

class Timeout extends Error {}

export async function chatStream({
  order,
  providers,
  messages,
  signal,
  breaker,
  firstByteMs = 8000,
}: {
  order: ProviderId[];
  providers: Partial<Record<ProviderId, Provider>>;
  messages: ProviderMessage[];
  signal: AbortSignal;
  breaker: Breaker;
  firstByteMs?: number;
}): Promise<{ provider: ProviderId; stream: ReadableStream<Uint8Array> }> {
  if (order.length === 0) throw new NoProviderError("No AI provider is configured");

  for (const id of order) {
    const provider = providers[id];
    if (!provider || breaker.isOpen(id)) continue;
    if (signal.aborted) break;

    const ctrl = new AbortController();
    const onAbort = () => ctrl.abort();
    signal.addEventListener("abort", onAbort, { once: true });
    const iter = provider({ messages, signal: ctrl.signal })[Symbol.asyncIterator]();

    let first: string | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let reason = "no text";
    const started = Date.now();
    try {
      const firstDelta = (async () => {
        for (;;) {
          const r = await iter.next();
          if (r.done) return undefined;
          if (r.value) return r.value;
        }
      })();
      firstDelta.catch(() => {});
      first = await Promise.race([
        firstDelta,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Timeout()), firstByteMs);
        }),
      ]);
    } catch (err) {
      // Only Hugging Face is paused: its free credit runs out. Groq keeps today's behaviour (one failed request, no pause).
      if (err instanceof ProviderError && id === "hf") breaker.trip(id, err.status);
      first = undefined;
      reason = err instanceof Timeout ? "timeout" : err instanceof ProviderError ? `status ${err.status ?? "?"}` : "error";
    } finally {
      clearTimeout(timer);
    }
    if (first === undefined) {
      ctrl.abort();
      signal.removeEventListener("abort", onAbort);
      // Logs only the provider, the reason and the time: never messages or keys.
      console.warn(`chat: provider ${id} failed before answering (${reason}, ${Date.now() - started} ms); trying the next one`);
      continue;
    }

    const enc = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(enc.encode(first));
      },
      async pull(controller) {
        try {
          const r = await iter.next();
          if (r.done) {
            signal.removeEventListener("abort", onAbort);
            controller.close();
          } else if (r.value) controller.enqueue(enc.encode(r.value));
        } catch {
          signal.removeEventListener("abort", onAbort);
          if (!ctrl.signal.aborted) {
            controller.enqueue(enc.encode("\n\n" + INTERRUPTED_MARKER));
            controller.close();
          } else {
            try {
              controller.close();
            } catch {}
          }
        }
      },
      cancel() {
        ctrl.abort();
        signal.removeEventListener("abort", onAbort);
        iter.return?.().catch(() => {});
      },
    });
    return { provider: id, stream };
  }
  throw new AllProvidersFailedError("Every AI provider failed");
}
