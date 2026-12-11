// Conversation state for the chat. Pure, so it can be tested without a browser.
import { INTERRUPTED_MARKER, INTERRUPTED_TEXT } from "@/lib/chatProtocol";

export type Msg = { role: "user" | "assistant"; content: string; error?: boolean };
export type Status = "idle" | "loading" | "streaming" | "error";
export type State = { messages: Msg[]; status: Status; queued?: string };
export type Action =
  | { type: "send"; text: string }
  | { type: "delta"; text: string }
  | { type: "done" }
  | { type: "fail"; text: string }
  | { type: "retry" }
  | { type: "reset" }
  | { type: "dequeue" }
  | { type: "load"; messages: Msg[] };

export const initialChat: State = { messages: [], status: "idle" };
export const STORAGE_KEY = "kk-chat";
const KEEP = 20;
const HISTORY = 10;

export const isBusy = (s: State) => s.status === "loading" || s.status === "streaming";

const withLast = (msgs: Msg[], fn: (m: Msg) => Msg): Msg[] => {
  const last = msgs.at(-1);
  return last?.role === "assistant" ? [...msgs.slice(0, -1), fn(last)] : msgs;
};

export function chatReducer(state: State, action: Action): State {
  switch (action.type) {
    case "send":
      if (isBusy(state)) return { ...state, queued: action.text };
      return {
        ...state,
        status: "loading",
        messages: [...state.messages, { role: "user", content: action.text }, { role: "assistant", content: "" }],
      };
    case "delta":
      return { ...state, status: "streaming", messages: withLast(state.messages, (m) => ({ ...m, content: m.content + action.text })) };
    case "done":
      return { ...state, status: "idle" };
    case "fail": {
      const last = state.messages.at(-1);
      const failed: Msg = { role: "assistant", content: action.text, error: true };
      const messages = last?.role === "assistant" ? [...state.messages.slice(0, -1), failed] : [...state.messages, failed];
      return { ...state, status: "error", messages };
    }
    case "retry": {
      const msgs = state.messages.at(-1)?.error ? state.messages.slice(0, -1) : state.messages;
      return { ...state, status: "loading", messages: [...msgs, { role: "assistant", content: "" }] };
    }
    case "reset":
      return initialChat;
    case "dequeue":
      return { messages: state.messages, status: state.status };
    case "load":
      // A restored conversation that ended in an error (e.g. an answer cut off by a reload) can be retried.
      return { messages: action.messages, status: action.messages.at(-1)?.error ? "error" : "idle" };
  }
}

/** What gets sent to the API: real turns only (no error bubbles, no empty answers), last 10. */
export const toHistory = (msgs: Msg[]) =>
  msgs.filter((m) => !m.error && m.content.trim() !== "").slice(-HISTORY).map(({ role, content }) => ({ role, content }));

/** The /api/chat request body. Voice mode asks for short spoken answers. */
export const requestBody = (msgs: Msg[], mode?: "voice", section?: string) => ({
  messages: toHistory(msgs),
  ...(mode ? { mode } : {}),
  ...(section ? { section } : {}),
});

/** What gets saved: an answer still in progress is saved as interrupted, so a reload never shows it as finished. */
export function persistable(state: State): Msg[] {
  if (!isBusy(state)) return state.messages;
  return withLast(state.messages, (m) => ({
    role: "assistant",
    content: m.content.trim() ? `${m.content.trimEnd()}\n\n${INTERRUPTED_TEXT}` : INTERRUPTED_TEXT,
    error: true,
  }));
}

const isMsg = (m: unknown): m is Msg =>
  !!m &&
  typeof m === "object" &&
  ((m as Msg).role === "user" || (m as Msg).role === "assistant") &&
  typeof (m as Msg).content === "string";

export function loadHistory(storage: Pick<Storage, "getItem">): Msg[] {
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw) || !raw.every(isMsg)) return [];
    const msgs = raw.map((m) => ({ role: m.role, content: m.content, ...(m.error ? { error: true } : {}) }));
    const last = msgs.at(-1);
    if (last?.role === "assistant" && last.content === "") msgs.pop();
    return msgs.slice(-KEEP);
  } catch {
    return [];
  }
}

export function saveHistory(storage: Pick<Storage, "setItem">, msgs: Msg[]) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(msgs.slice(-KEEP)));
  } catch {
    // storage full or blocked: the chat still works, it just won't survive a reload
  }
}

/** Reads the answer stream. Reports (and strips) the server's "interrupted" marker. */
export async function readStream(body: ReadableStream<Uint8Array>, onDelta: (text: string) => void): Promise<{ interrupted: boolean }> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let interrupted = false;
  for (;;) {
    const { done, value } = await reader.read();
    const text = done ? decoder.decode() : decoder.decode(value, { stream: true });
    if (text) {
      if (text.includes(INTERRUPTED_MARKER)) interrupted = true;
      const clean = text.replaceAll(INTERRUPTED_MARKER, "");
      if (clean) onDelta(clean);
    }
    if (done) return { interrupted };
  }
}
