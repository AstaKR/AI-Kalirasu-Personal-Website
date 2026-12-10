import { describe, expect, it } from "vitest";
import { createMouth } from "../components/twin/mouth";
import { pickVoice } from "../components/twin/pickVoice";
import { createSentenceQueue } from "../components/twin/sentences";
import { escapeAction, initialTwin, twinReducer, type TwinEvent, type TwinState } from "../components/twin/twinState";

describe("sentence queue", () => {
  it("releases complete sentences as text streams in", () => {
    const q = createSentenceQueue();
    expect(q.push("Hello wor")).toEqual([]);
    expect(q.push("ld. How are")).toEqual(["Hello world."]);
    expect(q.flush()).toEqual(["How are"]);
    expect(q.flush()).toEqual([]);
  });
  it("handles Tamil and bullets", () => {
    const q = createSentenceQueue();
    expect(q.push("அனுபவம் உள்ளது. சரி")).toEqual(["அனுபவம் உள்ளது."]);
    const b = createSentenceQueue();
    expect(b.push("- First item\n- Second")).toEqual(["First item"]);
    expect(b.flush()).toEqual(["Second"]);
  });
  it("splits long sentences so each utterance stays short", () => {
    const long = Array.from({ length: 80 }, (_, i) => `word${i}`).join(" ") + ", and more words here without a stop";
    const q = createSentenceQueue();
    const out = [...q.push(long), ...q.flush()];
    for (const s of out) expect(s.length).toBeLessThanOrEqual(180);
    expect(out.join(" ").replace(/\s+/g, " ")).toBe(long.replace(/\s+/g, " "));
  });
});

describe("pickVoice", () => {
  const voices = [
    { name: "Google US English", lang: "en-US" },
    { name: "Microsoft Ravi - English (India)", lang: "en-IN" },
    { name: "Microsoft Valluvar - Tamil (India)", lang: "ta-IN" },
  ];
  it("prefers Indian English and Tamil voices", () => {
    expect(pickVoice(voices, "en")?.name).toContain("Ravi");
    expect(pickVoice(voices, "ta")?.name).toContain("Valluvar");
  });
  it("returns null when nothing fits", () => {
    expect(pickVoice([], "en")).toBeNull();
    expect(pickVoice([], "ta")).toBeNull();
    expect(pickVoice([{ name: "UK", lang: "en-GB" }], "en")?.lang).toBe("en-GB");
    expect(pickVoice([{ name: "UK", lang: "en-GB" }], "ta")).toBeNull();
  });
});

describe("mouth driver", () => {
  it("opens on a word and closes after stop", () => {
    const m = createMouth();
    m.word(0);
    const peak = Math.max(...[60, 80, 100, 120].map((t) => m.value(t)));
    expect(peak).toBeGreaterThan(0.5);
    for (let t = 0; t < 2000; t += 16) {
      const v = m.value(t);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    m.stop(2000);
    expect(m.value(2150)).toBeLessThan(0.05);
  });
  it("keeps moving without word events while speaking, and follows loudness", () => {
    const m = createMouth();
    m.word(0);
    const later = Math.max(...Array.from({ length: 40 }, (_, i) => m.value(900 + i * 10)));
    expect(later).toBeGreaterThan(0.3);
    const l = createMouth();
    for (let t = 0; t <= 200; t += 16) l.level(1, t);
    expect(l.value(200)).toBeGreaterThan(0.9);
  });
});

describe("twin state", () => {
  const run = (events: TwinEvent[], from: TwinState = initialTwin) => events.reduce(twinReducer, from);
  it("plays the greeting only once", () => {
    const s = run([{ type: "talk" }, { type: "greetingEnd" }, { type: "talk" }]);
    expect(s).toMatchObject({ voiceOn: true, greeted: true, phase: "idle" });
    expect(run([{ type: "talk" }]).phase).toBe("greeting");
  });
  it("mute stops speaking, and nothing speaks while muted", () => {
    expect(run([{ type: "talk" }, { type: "greetingEnd" }, { type: "speak" }, { type: "mute" }])).toMatchObject({ voiceOn: false, phase: "idle" });
    expect(run([{ type: "speak" }]).phase).toBe("idle");
  });
  it("Escape stops speech first, then closes", () => {
    const speaking = run([{ type: "talk" }, { type: "greetingEnd" }, { type: "speak" }]);
    expect(escapeAction(speaking)).toBe("stopSpeech");
    expect(escapeAction(run([{ type: "talk" }]))).toBe("stopSpeech");
    expect(escapeAction(initialTwin)).toBe("close");
    expect(run([{ type: "note", text: "x" }]).note).toBe("x");
  });
});
