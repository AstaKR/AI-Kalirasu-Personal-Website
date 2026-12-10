// The numbers the face shader gets each frame. Pure.
import type { FaceConfig } from "./config";

const MAX_TILT = 0.035; // about 2° in radians
const BLINK_MS = 120;

export type FaceInputs = { time: number; mouth: number; blink: number; tiltX: number; tiltY: number; reduced: boolean };
export type FaceUniforms = { uBreath: number; uMouth: number; uBlink: number; uTilt: [number, number] };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function faceUniforms(t: FaceInputs, cfg: FaceConfig): FaceUniforms {
  if (t.reduced) return { uBreath: 0, uMouth: 0, uBlink: 0, uTilt: [0, 0] };
  return {
    uBreath: 0.01 * Math.sin((t.time * 2 * Math.PI) / 4),
    uMouth: cfg.mouth ? clamp(t.mouth, 0, 1) : 0,
    uBlink: clamp(t.blink, 0, 1),
    uTilt: [clamp(t.tiltX, -MAX_TILT, MAX_TILT), clamp(t.tiltY, -MAX_TILT, MAX_TILT)],
  };
}

/** When the next blink starts: 3–6 seconds from now. */
export const nextBlink = (now: number, rand: () => number) => now + 3000 + rand() * 3000;

/** How closed the eyes are, given milliseconds since the blink started. */
export function blinkAmount(since: number): number {
  if (since < 0 || since > BLINK_MS) return 0;
  return Math.sin((since / BLINK_MS) * Math.PI);
}
