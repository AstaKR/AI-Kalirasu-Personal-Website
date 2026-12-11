import { describe, expect, it } from "vitest";
import {
  CLIP_SECONDS, DANCE_AFTER, SPOT, WALK_SECONDS, planFor, poseAt, reactionFor, readHidden, robotAllowed, shouldDance, writeHidden,
} from "../components/robot/robotMotion";

describe("reactionFor", () => {
  it("maps sections to moves", () => {
    expect(reactionFor("top")).toBe("Wave");
    expect(reactionFor("about")).toBe("Yes");
    expect(reactionFor("experience")).toBe("Yes");
    expect(reactionFor("services")).toBe("Yes");
    expect(reactionFor("projects")).toBe("ThumbsUp");
    expect(reactionFor("products")).toBe("ThumbsUp");
    expect(reactionFor("hire")).toBe("Jump");
    expect(reactionFor("contact")).toBe("Jump");
    expect(reactionFor("whatever")).toBe("Yes");
  });
});

describe("planFor and poseAt", () => {
  it("walks to the other side, faces the way it walks, then reacts and faces the visitor", () => {
    const plan = planFor("projects", SPOT, 10);
    const mid = poseAt(plan, 10 + WALK_SECONDS / 2);
    expect(mid.clip).toBe("Walking");
    expect(mid.rotY).toBeCloseTo(-Math.PI / 2);
    expect(mid.x).toBeCloseTo(0);
    const react = poseAt(plan, 10 + WALK_SECONDS + 0.2);
    expect(react).toMatchObject({ clip: "ThumbsUp", rotY: 0, done: false });
    expect(react.x).toBeCloseTo(-SPOT);
    const after = poseAt(plan, 10 + WALK_SECONDS + CLIP_SECONDS.ThumbsUp + 0.01);
    expect(after).toMatchObject({ clip: "Idle", rotY: 0, done: true });
    expect(after.x).toBeCloseTo(-SPOT);
  });
  it("walks right from the left side", () => {
    const plan = planFor("top", -SPOT, 0);
    expect(poseAt(plan, 0.5).rotY).toBeCloseTo(Math.PI / 2);
    expect(plan.toX).toBeCloseTo(SPOT);
  });
  it("fast scrolling: a new plan starts from where the robot is now", () => {
    const first = planFor("about", SPOT, 0);
    const now = WALK_SECONDS / 2;
    const second = planFor("projects", poseAt(first, now).x, now);
    expect(second.fromX).toBeCloseTo(0);
    expect(poseAt(second, now + WALK_SECONDS + 0.1).clip).toBe("ThumbsUp");
  });
  it("no plan means idle at the start spot", () => {
    expect(poseAt(null, 5)).toEqual({ clip: "Idle", x: SPOT, rotY: 0, done: true });
  });
  it("a plan for a dance has no walk", () => {
    const d = planFor("dance", SPOT, 0);
    expect(poseAt(d, 0.1)).toMatchObject({ clip: "Dance", rotY: 0 });
    expect(poseAt(d, CLIP_SECONDS.Dance + 0.01).done).toBe(true);
  });
});

describe("shouldDance", () => {
  it("dances after 25 s of nothing", () => {
    expect(DANCE_AFTER).toBe(25);
    expect(shouldDance(0, 24.9)).toBe(false);
    expect(shouldDance(0, 25)).toBe(true);
  });
});

describe("robotAllowed", () => {
  it("needs WebGL, no data saver and more than 2 GB", () => {
    expect(robotAllowed({ webgl: true })).toBe(true);
    expect(robotAllowed({ webgl: false })).toBe(false);
    expect(robotAllowed({ webgl: true, saveData: true })).toBe(false);
    expect(robotAllowed({ webgl: true, deviceMemory: 2 })).toBe(false);
    expect(robotAllowed({ webgl: true, deviceMemory: 4 })).toBe(true);
  });
});

describe("hidden setting", () => {
  it("round-trips through storage", () => {
    const m = new Map<string, string>();
    const s = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
    expect(readHidden(s)).toBe(false);
    writeHidden(s, true);
    expect(readHidden(s)).toBe(true);
    writeHidden(s, false);
    expect(readHidden(s)).toBe(false);
  });
  it("blocked storage means shown, and writing does not throw", () => {
    const bad = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); }, removeItem: () => { throw new Error("blocked"); } };
    expect(readHidden(bad)).toBe(false);
    expect(() => writeHidden(bad, true)).not.toThrow();
    expect(readHidden(null)).toBe(false);
  });
});
