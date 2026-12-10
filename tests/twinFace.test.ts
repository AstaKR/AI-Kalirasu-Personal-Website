import { describe, expect, it } from "vitest";
import { faceConfig } from "../components/twin/face/config";
import { landmarks } from "../components/twin/face/landmarks";
import { FRAGMENT } from "../components/twin/face/shader";
import { blinkAmount, faceUniforms, nextBlink } from "../components/twin/face/uniforms";

const t = { time: 1, mouth: 1, blink: 1, tiltX: 1, tiltY: -1, reduced: false };

describe("face landmarks", () => {
  it("sit inside the photo in a sensible order", () => {
    for (const p of [landmarks.eyeL, landmarks.eyeR, landmarks.mouth, landmarks.chin]) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(1);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(1);
    }
    expect(landmarks.eyeL.x).toBeLessThan(landmarks.eyeR.x);
    expect(Math.max(landmarks.eyeL.y, landmarks.eyeR.y)).toBeLessThan(landmarks.mouth.y);
    expect(landmarks.mouth.y).toBeLessThan(landmarks.chin.y);
    expect(landmarks.mouthHalfWidth).toBeGreaterThan(0.05);
    expect(landmarks.mouthHalfWidth).toBeLessThan(0.2);
  });
});

describe("faceUniforms", () => {
  it("is still under reduced motion", () => {
    expect(faceUniforms({ ...t, reduced: true }, faceConfig)).toEqual({ uBreath: 0, uMouth: 0, uBlink: 0, uTilt: [0, 0] });
  });
  it("respects the mouth setting", () => {
    expect(faceUniforms(t, { mouth: false }).uMouth).toBe(0);
    expect(faceUniforms(t, { mouth: true }).uMouth).toBe(1);
  });
  it("keeps tilt and breathing subtle", () => {
    const u = faceUniforms({ ...t, tiltX: 50, tiltY: -50 }, faceConfig);
    expect(Math.abs(u.uTilt[0])).toBeLessThanOrEqual(0.035);
    expect(Math.abs(u.uTilt[1])).toBeLessThanOrEqual(0.035);
    for (let s = 0; s < 8; s += 0.1) expect(Math.abs(faceUniforms({ ...t, time: s }, faceConfig).uBreath)).toBeLessThanOrEqual(0.01);
  });
});

describe("blinking", () => {
  it("schedules the next blink 3–6 s ahead", () => {
    expect(nextBlink(1000, () => 0)).toBeGreaterThanOrEqual(4000);
    expect(nextBlink(1000, () => 0.999)).toBeLessThanOrEqual(7000);
  });
  it("closes and opens within about 120 ms", () => {
    expect(blinkAmount(-1)).toBe(0);
    expect(blinkAmount(60)).toBeGreaterThan(0.9);
    expect(blinkAmount(130)).toBe(0);
  });
});

describe("shader", () => {
  it("declares the animation inputs", () => {
    for (const u of ["uMouth", "uBlink", "uBreath", "uTilt"]) expect(FRAGMENT).toMatch(new RegExp(`uniform \\w+ ${u};`));
  });
});
