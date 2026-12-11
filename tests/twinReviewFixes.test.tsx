import { describe, expect, it, vi } from "vitest";
import { FoxBoundary } from "../components/twin/fox/Fox3D";
import { createTwinController, NO_VOICE_NOTE } from "../components/twin/useTwin";
import type { TwinEvent } from "../components/twin/twinState";
import { initialTwin } from "../components/twin/twinState";
import { createBrowserVoice, type TwinVoice } from "../components/twin/voice";

type Utt = { text: string; onend?: () => void; voice?: unknown };
const synthWith = (voices: { name: string; lang: string }[]) => {
  const listeners: (() => void)[] = [];
  return {
    getVoices: () => voices,
    speak: vi.fn(),
    cancel: vi.fn(),
    addEventListener: (_: string, cb: () => void) => listeners.push(cb),
    removeEventListener: () => {},
    fire: () => listeners.forEach((l) => l()),
  };
};
const make = (text: string) => ({ text }) as Utt;
const flush = () => new Promise((r) => setTimeout(r, 0));

describe("review fix 2: a stopped sentence is never spoken late", () => {
  it("stop during the voice-list wait cancels the sentence", async () => {
    const list: { name: string; lang: string }[] = [];
    const synth = synthWith(list);
    const v = createBrowserVoice(synth as never, make as never, 50);
    const p = v.speak("Hello there.", "en");
    v.stop();
    list.push({ name: "UK", lang: "en-GB" });
    synth.fire();
    await p;
    expect(synth.speak).not.toHaveBeenCalled();
  });
});

describe("review fix 4: a lost utterance cannot hang the queue", () => {
  it("resolves after the watchdog when onend never fires", async () => {
    const synth = synthWith([{ name: "UK", lang: "en-GB" }]);
    const v = createBrowserVoice(synth as never, make as never, 10, () => 30);
    const start = Date.now();
    await v.speak("Hello.", "en");
    expect(Date.now() - start).toBeLessThan(1000);
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });
});

describe("review fix 3: speak reports whether anything was said", () => {
  it("returns false with no voice", async () => {
    const v = createBrowserVoice(synthWith([]) as never, make as never, 10);
    expect(await v.speak("Hi.", "en")).toBe(false);
  });
});

const fakeVoice = (spokenOk = true) => {
  const said: string[] = [];
  const v: TwinVoice = {
    speak: vi.fn(async (t: string) => {
      said.push(t);
      return spokenOk;
    }),
    stop: vi.fn(),
    available: () => spokenOk,
    onWord: () => {},
  };
  return { v, said };
};
const controller = (voice: TwinVoice) => {
  const events: TwinEvent[] = [];
  const c = createTwinController((e) => events.push(e), () => {}, () => voice);
  c.sync({ ...initialTwin, voiceOn: true, greeted: true }, { onHeard() {}, onInterim() {} });
  return { c, events };
};

describe("review fix 1: a stop holds until the next question", () => {
  it("ignores the rest of the stream after a stop, and speaks again after restart", async () => {
    const { v, said } = fakeVoice();
    const { c } = controller(v);
    c.bridge.onDelta("First sentence. ");
    await flush();
    expect(said).toEqual(["First sentence."]);
    c.bridge.stopSpeech();
    c.bridge.onDelta("Second sentence. ");
    c.bridge.onSettled(true);
    await flush();
    expect(said).toEqual(["First sentence."]);
    c.bridge.restart();
    c.bridge.onDelta("New answer. ");
    await flush();
    expect(said).toEqual(["First sentence.", "New answer."]);
  });
});

describe("review fix 3: no voice on the device", () => {
  it("shows a note and stops trying", async () => {
    const { v } = fakeVoice(false);
    const { c, events } = controller(v);
    c.bridge.onDelta("One. Two. ");
    await flush();
    await flush();
    expect(events).toContainEqual({ type: "note", text: NO_VOICE_NOTE });
    expect(v.speak).toHaveBeenCalledTimes(1);
    expect(events).toContainEqual({ type: "spoken" });
  });
});

describe("review fix 5: a failed 3D load falls back to the poster", () => {
  it("switches to the poster after an error", () => {
    expect(FoxBoundary.getDerivedStateFromError()).toEqual({ failed: true });
  });
});
