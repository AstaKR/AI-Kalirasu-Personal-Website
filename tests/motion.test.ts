import { describe, expect, it } from "vitest";
import { getMotionPrefs } from "@/components/motion/prefs";

describe("getMotionPrefs", () => {
  it("is rich on a capable desktop with a mouse", () => {
    expect(getMotionPrefs({ reduced: false, finePointer: true, deviceMemory: 8 })).toEqual({
      reducedMotion: false,
      finePointer: true,
      lite: false,
      rich: true,
    });
  });

  it("turns rich effects off when the user prefers reduced motion", () => {
    const p = getMotionPrefs({ reduced: true, finePointer: true, deviceMemory: 8 });
    expect(p.reducedMotion).toBe(true);
    expect(p.rich).toBe(false);
  });

  it("treats touch devices as lite (no hover-only effects)", () => {
    const p = getMotionPrefs({ reduced: false, finePointer: false });
    expect(p.lite).toBe(true);
    expect(p.rich).toBe(false);
  });

  it("treats low-memory devices as lite", () => {
    expect(getMotionPrefs({ reduced: false, finePointer: true, deviceMemory: 4 }).lite).toBe(true);
  });

  it("treats Save-Data as lite", () => {
    expect(getMotionPrefs({ reduced: false, finePointer: true, saveData: true }).lite).toBe(true);
  });
});
