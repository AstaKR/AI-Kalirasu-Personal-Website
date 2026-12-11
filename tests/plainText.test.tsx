import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { plainText } from "../lib/plainText";
import { createSentenceQueue } from "../components/twin/sentences";
import ChatPanel from "../components/chat/ChatPanel";

describe("plainText removes markdown the AI sometimes adds", () => {
  it("drops bold markers, including half-streamed ones", () => {
    expect(plainText("- **ASTA Desk** – a live SaaS")).toBe("- ASTA Desk – a live SaaS");
    expect(plainText("__ASTA One__ is in development")).toBe("ASTA One is in development");
    expect(plainText("Kalirasu runs **AST")).toBe("Kalirasu runs AST");
  });
  it("drops headings and code ticks, and turns * bullets into •", () => {
    expect(plainText("### Experience\n* Sophos `VPN`")).toBe("Experience\n• Sophos VPN");
  });
  it("leaves normal text alone", () => {
    const s = "He keeps 85+ stores at 99%+ uptime.\n- Windows Server\n2 × 3 = 6";
    expect(plainText(s)).toBe(s);
  });
});

describe("chat shows and speaks clean text", () => {
  it("the chat bubble shows no ** marks", () => {
    const html = renderToStaticMarkup(
      <ChatPanel messages={[{ role: "assistant", content: "**ASTA Desk** is live." }]} status="idle" onSend={() => {}} onRetry={() => {}} />,
    );
    expect(html).toContain("ASTA Desk is live.");
    expect(html).not.toContain("**");
  });
  it("the voice does not read the marks", () => {
    const q = createSentenceQueue();
    const said = [...q.push("**ASTA Desk** is live. Next."), ...q.flush()].join(" ");
    expect(said).toBe("ASTA Desk is live. Next.");
  });
});
