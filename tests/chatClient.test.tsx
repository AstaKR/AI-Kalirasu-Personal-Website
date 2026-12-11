import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ChatPanel from "../components/chat/ChatPanel";
import {
  chatReducer,
  initialChat,
  loadHistory,
  persistable,
  readStream,
  saveHistory,
  toHistory,
  type Msg,
  type State,
} from "../components/chat/chatState";
import { suggestionGroups } from "../components/chat/suggestions";
import { detectLanguage } from "../lib/ai/language";
import { INTERRUPTED_MARKER, INTERRUPTED_TEXT } from "../lib/chatProtocol";

const run = (actions: Parameters<typeof chatReducer>[1][], from: State = initialChat) => actions.reduce(chatReducer, from);

describe("chatReducer", () => {
  it("send → delta → done", () => {
    const s = run([{ type: "send", text: "Hello?" }, { type: "delta", text: "H" }, { type: "delta", text: "i" }, { type: "done" }]);
    expect(s.messages).toEqual([
      { role: "user", content: "Hello?" },
      { role: "assistant", content: "Hi" },
    ]);
    expect(s.status).toBe("idle");
  });
  it("queues a question sent while busy (newest wins) without touching messages", () => {
    const busy = run([{ type: "send", text: "a" }, { type: "delta", text: "x" }]);
    const s = run([{ type: "send", text: "b" }, { type: "send", text: "c" }], busy);
    expect(s.messages).toEqual(busy.messages);
    expect(s.queued).toBe("c");
    expect(chatReducer(s, { type: "dequeue" }).queued).toBeUndefined();
  });
  it("fail then retry", () => {
    const failed = run([{ type: "send", text: "a" }, { type: "fail", text: "Busy" }]);
    expect(failed.status).toBe("error");
    expect(failed.messages[1]).toEqual({ role: "assistant", content: "Busy", error: true });
    const s = chatReducer(failed, { type: "retry" });
    expect(s.messages).toEqual([
      { role: "user", content: "a" },
      { role: "assistant", content: "" },
    ]);
    expect(s.status).toBe("loading");
  });
  it("reset and load", () => {
    const s = run([{ type: "send", text: "a" }, { type: "reset" }]);
    expect(s).toEqual(initialChat);
    const loaded = chatReducer(initialChat, { type: "load", messages: [{ role: "user", content: "q" }] });
    expect(loaded.messages).toHaveLength(1);
  });
});

describe("history helpers", () => {
  it("toHistory drops errors and empty turns and keeps 10", () => {
    const msgs: Msg[] = [
      { role: "user", content: "a" },
      { role: "assistant", content: "Busy", error: true },
      { role: "user", content: "b" },
      { role: "assistant", content: "" },
    ];
    expect(toHistory(msgs)).toEqual([
      { role: "user", content: "a" },
      { role: "user", content: "b" },
    ]);
    const many = Array.from({ length: 14 }, (_, i): Msg => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
    expect(toHistory(many)).toHaveLength(10);
  });
  it("persistable marks an unfinished answer as interrupted", () => {
    const streaming = run([{ type: "send", text: "a" }, { type: "delta", text: "Part" }]);
    expect(persistable(streaming).at(-1)).toEqual({ role: "assistant", content: "Part\n\n" + INTERRUPTED_TEXT, error: true });
    const waiting = run([{ type: "send", text: "a" }]);
    expect(persistable(waiting).at(-1)).toEqual({ role: "assistant", content: INTERRUPTED_TEXT, error: true });
    const done = run([{ type: "done" }], streaming);
    expect(persistable(done)).toEqual(done.messages);
  });
  it("loadHistory tolerates bad data, keeps 20 and drops a trailing empty answer", () => {
    const store = (v: string | null) => ({ getItem: () => v });
    expect(loadHistory(store("{bad"))).toEqual([]);
    expect(loadHistory(store(null))).toEqual([]);
    expect(loadHistory(store(JSON.stringify([{ role: "x", content: 1 }])))).toEqual([]);
    const many = Array.from({ length: 25 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
    expect(loadHistory(store(JSON.stringify(many)))).toHaveLength(20);
    const trailing = [{ role: "user", content: "a" }, { role: "assistant", content: "" }];
    expect(loadHistory(store(JSON.stringify(trailing)))).toEqual([{ role: "user", content: "a" }]);
  });
  it("saveHistory writes to kk-chat and survives a throwing storage", () => {
    const data: Record<string, string> = {};
    saveHistory({ setItem: (k, v) => (data[k] = v) }, [{ role: "user", content: "a" }]);
    expect(JSON.parse(data["kk-chat"])).toEqual([{ role: "user", content: "a" }]);
    expect(() => saveHistory({ setItem: () => { throw new Error("full"); } }, [])).not.toThrow();
  });
});

describe("readStream", () => {
  it("passes text through and detects the interrupted marker", async () => {
    const enc = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(enc.encode("Hello"));
        c.enqueue(enc.encode(" world\n\n" + INTERRUPTED_MARKER));
        c.close();
      },
    });
    let text = "";
    const r = await readStream(body, (d) => (text += d));
    expect(text).toBe("Hello world\n\n");
    expect(r.interrupted).toBe(true);
  });
});

describe("suggestions", () => {
  it("has the five groups in order with today's questions kept", () => {
    expect(suggestionGroups.map((g) => g.label)).toEqual(["Recruiter", "Technical", "Projects", "ASTA products", "Freelance"]);
    const all = suggestionGroups.flatMap((g) => g.questions);
    for (const q of [
      "Why is Kalirasu a good fit for an IT Manager role?",
      "What hospital IT experience does he have?",
      "Is he available to join, and where?",
      "Can he set up a firewall and VPN for my branches?",
      "I need NAS backup for my clinic. Can he help?",
      "What is ASTA Desk?",
      "Kalirasu-வின் அனுபவம் என்ன?",
    ]) expect(all).toContain(q);
    expect(detectLanguage("Kalirasu-வின் அனுபவம் என்ன?")).toBe("ta");
  });
});

describe("ChatPanel", () => {
  const noop = () => {};
  it("shows the suggestion groups when empty", () => {
    const html = renderToStaticMarkup(<ChatPanel messages={[]} status="idle" onSend={noop} onRetry={noop} />);
    for (const g of suggestionGroups) expect(html).toContain(`>${g.label}<`);
    expect(html).toContain('aria-live="polite"');
  });
  it("offers Retry, WhatsApp and email on an error", () => {
    const html = renderToStaticMarkup(
      <ChatPanel
        messages={[
          { role: "user", content: "a" },
          { role: "assistant", content: "Busy", error: true },
        ]}
        status="error"
        onSend={noop}
        onRetry={noop}
      />,
    );
    expect(html).toContain(">Retry<");
    expect(html).toContain("https://wa.me/918870146788");
    expect(html).toContain("mailto:astakr108@gmail.com");
  });
});
