import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createLayoutGate } from "@/lib/motion";
import { css, enclosingAtRules } from "./cssBlocks";

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("layout gate (deep link waits for the pin)", () => {
  it("settles at once when nothing holds it", async () => {
    let done = false;
    createLayoutGate().settled().then(() => (done = true));
    await flush();
    expect(done).toBe(true);
  });

  it("waits for every hold to be released", async () => {
    const gate = createLayoutGate();
    const a = gate.hold();
    const b = gate.hold();
    let done = false;
    gate.settled().then(() => (done = true));
    a();
    await flush();
    expect(done).toBe(false);
    b();
    await flush();
    expect(done).toBe(true);
  });

  it("ignores a release called twice", async () => {
    const gate = createLayoutGate();
    const a = gate.hold();
    const b = gate.hold();
    a();
    a();
    let done = false;
    gate.settled().then(() => (done = true));
    await flush();
    expect(done).toBe(false);
    b();
    await flush();
    expect(done).toBe(true);
  });

  it("is held by the pinned scene and awaited by the project deep link", () => {
    const pin = readFileSync("components/motion/engine/PinnedScene.tsx", "utf8");
    expect(pin).toMatch(/holdLayout\(\)/);
    const sw = readFileSync("components/sections/projects/ProjectSwitcher.tsx", "utf8");
    expect(sw).toMatch(/await layoutSettled\(\)/);
  });
});

describe("panels clear the fixed header without Lenis", () => {
  it("gives project panels a scroll margin", () => {
    expect(css).toMatch(/\.project-panel\s*\{[^}]*scroll-margin-top:\s*88px/);
    expect(enclosingAtRules(css, ".project-panel {").flat().join(" ")).not.toContain("min-width");
  });

  it("does not smooth-scroll when the visitor asked for reduced motion", () => {
    const sel = readFileSync("components/sections/projects/select.ts", "utf8");
    expect(sel).toMatch(/prefers-reduced-motion: reduce/);
  });
});
