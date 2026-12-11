import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ENQUIRY_NEEDS, ENQUIRY_ORGS, enquiryMessage } from "../components/chat/enquiry";
import ProjectEnquiry from "../components/chat/ProjectEnquiry";
import ChatPanel from "../components/chat/ChatPanel";
import { profile } from "../lib/profile";

const noop = () => {};

describe("project enquiry message", () => {
  it("offers every service plus 'Something else', and common organisation types", () => {
    expect(ENQUIRY_NEEDS).toEqual([...profile.services.map((s) => s.title), "Something else"]);
    expect(ENQUIRY_ORGS).toEqual(["Hospital", "Clinic", "Retail chain", "Office or business", "Other"]);
  });

  it("builds a clear WhatsApp message from the answers, skipping blanks", () => {
    expect(enquiryMessage({ need: "Firewall & VPN", org: "Clinic", sites: " 3 ", details: "  Two branches need VPN.  " })).toBe(
      [
        "Hi Kalirasu, I saw your website and would like to start a project.",
        "Need: Firewall & VPN",
        "Organisation: Clinic",
        "Sites or branches: 3",
        "Details: Two branches need VPN.",
      ].join("\n"),
    );
    expect(enquiryMessage({ need: "Custom Software", org: "Other", sites: "", details: "" })).toBe(
      ["Hi Kalirasu, I saw your website and would like to start a project.", "Need: Custom Software", "Organisation: Other"].join("\n"),
    );
  });

  it("keeps fields short", () => {
    const m = enquiryMessage({ need: "Custom Software", org: "Other", sites: "1".repeat(50), details: "x".repeat(900) });
    expect(m).toContain(`Sites or branches: ${"1".repeat(20)}\n`);
    expect(m.endsWith(`Details: ${"x".repeat(300)}`)).toBe(true);
  });
});

describe("project enquiry form", () => {
  const html = renderToStaticMarkup(<ProjectEnquiry onClose={noop} />);
  it("has labelled fields and says nothing is stored", () => {
    for (const l of ["What do you need?", "Type of organisation", "Number of sites or branches (optional)", "Details (optional)"]) {
      expect(html).toContain(l);
    }
    expect(html).toContain("Nothing is saved on this website");
  });
  it("does not offer to send until the two required answers are chosen", () => {
    expect(html).not.toContain("https://wa.me/");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>[^<]*<svg[\s\S]*?Open in WhatsApp/);
  });
});

describe("chat quick actions", () => {
  it("Start a project opens the form inside the chat, and the actions show from the start", () => {
    const html = renderToStaticMarkup(<ChatPanel messages={[]} status="idle" onSend={noop} onRetry={noop} />);
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>[\s\S]*?Start a project/);
    expect(html).toContain("Resume");
  });
});

describe("project form fits short screens", () => {
  it("scrolls inside the chat window instead of being cut off", () => {
    const html = renderToStaticMarkup(<ProjectEnquiry onClose={noop} />);
    expect(html).toMatch(/<section[^>]*class="[^"]*min-h-0[^"]*overflow-y-auto/);
  });
});

describe("project form makes room in the chat window", () => {
  it("the chat shrinks the fox while the form is open", async () => {
    const src = (await import("node:fs")).readFileSync("components/chat/ChatWidget.tsx", "utf8");
    expect(src).toContain("compact={compact || messages.length > 0 || enquiring}");
    expect(src).toContain("onEnquiring={setEnquiring}");
  });
});
