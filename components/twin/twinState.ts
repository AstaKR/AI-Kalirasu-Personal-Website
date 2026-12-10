// What the twin is doing. Pure.
export type TwinPhase = "idle" | "greeting" | "speaking" | "listening";
export type TwinState = { voiceOn: boolean; phase: TwinPhase; greeted: boolean; note?: string };
export type TwinEvent =
  | { type: "talk" }
  | { type: "greetingEnd" }
  | { type: "speak" }
  | { type: "spoken" }
  | { type: "listen" }
  | { type: "heard" }
  | { type: "mute" }
  | { type: "stop" }
  | { type: "note"; text?: string };

export const initialTwin: TwinState = { voiceOn: false, phase: "idle", greeted: false };

export function twinReducer(s: TwinState, e: TwinEvent): TwinState {
  switch (e.type) {
    case "talk":
      return { ...s, voiceOn: true, note: undefined, phase: s.greeted ? s.phase : "greeting" };
    case "greetingEnd":
      return { ...s, greeted: true, phase: s.phase === "greeting" ? "idle" : s.phase };
    case "speak":
      return s.voiceOn ? { ...s, phase: "speaking" } : s;
    case "spoken":
      return s.phase === "speaking" ? { ...s, phase: "idle" } : s;
    case "listen":
      return { ...s, phase: "listening", note: undefined };
    case "heard":
      return s.phase === "listening" ? { ...s, phase: "idle" } : s;
    case "mute":
      return { ...s, voiceOn: false, phase: "idle" };
    case "stop":
      return { ...s, phase: "idle" };
    case "note":
      return { ...s, note: e.text };
  }
}

/** Escape stops the twin talking first; only when it is quiet does Escape close the panel. */
export const escapeAction = (s: TwinState): "stopSpeech" | "close" =>
  s.phase === "speaking" || s.phase === "greeting" ? "stopSpeech" : "close";
