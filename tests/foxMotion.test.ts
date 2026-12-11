import { describe, expect, it } from "vitest";
import { DANCE_SECONDS, foxPose, modeFor } from "../components/twin/fox/foxMotion";
import { initialTwin, twinReducer } from "../components/twin/twinState";

describe("fox mode", () => {
  it("follows the twin, and dancing wins only when nothing else is happening", () => {
    expect(modeFor({ ...initialTwin })).toBe("idle");
    expect(modeFor({ ...initialTwin, phase: "speaking" })).toBe("speaking");
    expect(modeFor({ ...initialTwin, phase: "greeting" })).toBe("greeting");
    expect(modeFor({ ...initialTwin, phase: "listening" })).toBe("listening");
    expect(modeFor({ ...initialTwin, dancing: true })).toBe("dancing");
    expect(modeFor({ ...initialTwin, dancing: true, phase: "speaking" })).toBe("speaking");
  });
});

describe("fox poses", () => {
  it("looks around while idle and stays grounded", () => {
    for (let t = 0; t < 6; t += 0.25) {
      const p = foxPose("idle", t, 0);
      expect(p.clip).toBe("Survey");
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThan(0.03);
    }
  });
  it("trots in when greeting, then faces the visitor", () => {
    expect(foxPose("greeting", 0.2, 0).clip).toBe("Walk");
    expect(foxPose("greeting", 0.2, 0).x).toBeLessThan(-0.3);
    const settled = foxPose("greeting", 3, 0);
    expect(settled.x).toBeCloseTo(0, 2);
    expect(settled.clip).toBe("Survey");
  });
  it("nods with speech", () => {
    expect(foxPose("speaking", 1, 1).headX).toBeLessThan(foxPose("speaking", 1, 0).headX);
    expect(foxPose("speaking", 1, 1).y).toBeGreaterThan(foxPose("speaking", 1, 0).y);
  });
  it("tilts its head while listening", () => {
    expect(Math.abs(foxPose("listening", 1, 0).headZ)).toBeGreaterThan(0.1);
  });
  it("dances: hops, spins a full turn, wags and lands where it started", () => {
    const ys = Array.from({ length: 70 }, (_, i) => foxPose("dancing", (i / 70) * DANCE_SECONDS, 0).y);
    expect(Math.max(...ys)).toBeGreaterThan(0.08);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    const start = foxPose("dancing", 0, 0).rotY;
    const end = foxPose("dancing", DANCE_SECONDS, 0).rotY;
    expect(end - start).toBeCloseTo(Math.PI * 2, 3);
    const tails = Array.from({ length: 30 }, (_, i) => foxPose("dancing", 0.5 + i * 0.03, 0).tail);
    expect(Math.max(...tails) - Math.min(...tails)).toBeGreaterThan(1);
    expect(DANCE_SECONDS).toBeGreaterThan(3);
    expect(DANCE_SECONDS).toBeLessThan(4.5);
  });
  it("is still under reduced motion", () => {
    for (const m of ["idle", "speaking", "dancing", "greeting"] as const) {
      const p = foxPose(m, 1.3, 1, true);
      expect(p).toMatchObject({ y: 0, x: 0, rotZ: 0, headX: 0, headZ: 0, tail: 0, clipSpeed: 0 });
    }
  });
});

describe("dance state", () => {
  it("starts and ends, and stops for speech or listening", () => {
    const d = twinReducer(initialTwin, { type: "dance" });
    expect(d.dancing).toBe(true);
    expect(twinReducer(d, { type: "danceEnd" }).dancing).toBe(false);
    expect(twinReducer(d, { type: "listen" }).dancing).toBe(false);
    expect(twinReducer({ ...d, voiceOn: true }, { type: "speak" }).dancing).toBe(false);
  });
});
