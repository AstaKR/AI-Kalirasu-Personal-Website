import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { askFromSearch, askHref } from "@/lib/askLink";

describe("ask links from service pages", () => {
  it("round-trips a question through the address", () => {
    const href = askHref("Can Kalirasu help with Firewall & VPN?");
    expect(askFromSearch(href.slice(1))).toBe("Can Kalirasu help with Firewall & VPN?");
  });
  it("ignores empty and caps long questions", () => {
    expect(askFromSearch("?ask=%20")).toBeUndefined();
    expect(askFromSearch("")).toBeUndefined();
    expect(askFromSearch(`?ask=${"a".repeat(500)}`)!.length).toBe(300);
  });
  it("the chat reads it once and removes it from the address", () => {
    const src = readFileSync("components/chat/ChatWidget.tsx", "utf8");
    expect(src).toContain("askFromSearch(window.location.search)");
    expect(src).toContain("history.replaceState");
  });
});
