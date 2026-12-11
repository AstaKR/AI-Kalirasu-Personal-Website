// Where the fox is and how it moves, for each mode, at time t (seconds since the mode began).
// Pure: the 3D component applies these on top of the model's own clips.
import type { TwinState } from "../twinState";

export type FoxMode = "idle" | "greeting" | "speaking" | "listening" | "dancing";
export type FoxClip = "Survey" | "Walk" | "Run";
export type FoxPose = {
  clip: FoxClip;
  clipSpeed: number;
  x: number;
  y: number;
  rotY: number;
  rotZ: number;
  headX: number;
  headZ: number;
  tail: number;
};

export const DANCE_SECONDS = 3.6;
/** Turned a little toward the viewer, so the whole body shows. */
export const FACING = -0.55;
const WALK_IN = 1.6;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;
const easeInOut = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);

export function modeFor(s: TwinState): FoxMode {
  if (s.phase !== "idle") return s.phase;
  return s.dancing ? "dancing" : "idle";
}

const still: FoxPose = { clip: "Survey", clipSpeed: 0, x: 0, y: 0, rotY: FACING, rotZ: 0, headX: 0, headZ: 0, tail: 0 };

export function foxPose(mode: FoxMode, t: number, talk: number, reduced = false): FoxPose {
  if (reduced) return still;
  const breathe = 0.008 * (1 + Math.sin(t * ((2 * Math.PI) / 3)));
  switch (mode) {
    case "idle":
      return { ...still, clipSpeed: 1, y: breathe, tail: 0.15 * Math.sin(t * 2) };
    case "greeting": {
      if (t >= WALK_IN) return { ...still, clipSpeed: 1, y: breathe, tail: 0.35 * Math.sin(t * 7), headZ: 0.12 };
      const k = clamp01(t / WALK_IN);
      // Trots in from the left, then turns to face the visitor over the last part of the walk.
      const turn = easeInOut(clamp01((k - 0.7) / 0.3));
      return {
        ...still,
        clip: "Walk",
        clipSpeed: 1.2,
        x: -0.9 * (1 - easeOut(k)),
        rotY: Math.PI / 2 + (FACING - Math.PI / 2) * turn,
        tail: 0.3 * Math.sin(t * 9),
      };
    }
    case "speaking":
      return {
        ...still,
        clipSpeed: 0.6,
        y: breathe + 0.05 * talk,
        headX: -0.28 * talk,
        headZ: 0.06 * Math.sin(t * 1.7),
        tail: 0.35 * Math.sin(t * 5),
      };
    case "listening":
      return { ...still, clipSpeed: 0.3, y: breathe, headZ: 0.26, headX: 0.08, tail: 0.1 * Math.sin(t * 3) };
    case "dancing": {
      const spin = 2 * Math.PI * easeInOut(clamp01((t - 1.3) / 1.1));
      return {
        clip: "Run",
        clipSpeed: 0.55,
        x: 0.12 * Math.sin(t * Math.PI * 1.1),
        y: 0.13 * Math.abs(Math.sin(t * Math.PI * 2)),
        rotY: FACING + spin,
        rotZ: 0.16 * Math.sin(t * Math.PI * 1.1),
        headX: -0.15 * Math.abs(Math.sin(t * Math.PI * 2)),
        headZ: 0.2 * Math.sin(t * Math.PI * 2.2),
        tail: 0.9 * Math.sin(t * 18),
      };
    }
  }
}
