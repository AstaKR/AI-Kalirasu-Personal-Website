export class ProviderError extends Error {
  constructor(public status?: number, message = `Provider error${status ? ` ${status}` : ""}`) {
    super(message);
    this.name = "ProviderError";
  }
}
export class NoProviderError extends Error {
  name = "NoProviderError";
}
export class AllProvidersFailedError extends Error {
  name = "AllProvidersFailedError";
}

export type ProviderMessage = { role: "system" | "user" | "assistant"; content: string };
/** Streams text deltas. Throws (ProviderError with the HTTP status when known) on failure. */
export type Provider = (args: { messages: ProviderMessage[]; signal: AbortSignal }) => AsyncIterable<string>;
