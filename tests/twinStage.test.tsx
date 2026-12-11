import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ChatPanel from "../components/chat/ChatPanel";
import TwinStage, { type TwinView } from "../components/twin/TwinStage";
import { createListener, listenError } from "../components/twin/listen";
import { createSentenceQueue } from "../components/twin/sentences";
import { initialTwin, type TwinState } from "../components/twin/twinState";
import { routeDelta } from "../components/twin/useTwin";
import { createBrowserVoice } from "../components/twin/voice";

const view = (state: Partial<TwinState> = {}, extra: Partial<TwinView> = {}): TwinView => ({
  state: { ...initialTwin, ...state },
  listenerSupported: true,
  talk() {},
  mute() {},
  playGreeting() {},
  micStart() {},
  micStop() {},
  dance() {},
  canDance: true,
  ...extra,
});
const stage = (v: TwinView) =>
  renderToStaticMarkup(
    <TwinStage twin={v} lang="en" onLang={() => {}} compact={false}>
      <div id="fox-slot" />
    </TwinStage>,
  );

describe("TwinStage", () => {
  it("shows the label, Talk to me, the language switch and a live status", () => {
    const html = stage(view());
    expect(html).toContain("AI assistant · AI voice");
    expect(html).toContain('id="fox-slot"');
    expect(html).toContain("tomkranis");
    expect(html).toContain(">Dance<");
    expect(html).toContain("Talk to me");
    expect(html).toContain("English");
    expect(html).toContain("தமிழ்");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("Ask by voice");
  });
  it("shows the greeting text only while greeting", () => {
    expect(stage(view({ phase: "greeting" }, { caption: "Hi there" }))).toContain("Hi there");
    expect(stage(view({ greeted: true }, { caption: "Hi there" }))).not.toContain("Hi there");
  });
  it("hides Dance under reduced motion", () => {
    expect(stage(view({}, { canDance: false }))).not.toContain(">Dance<");
  });
  it("hides the mic when the browser can't listen", () => {
    expect(stage(view({}, { listenerSupported: false }))).not.toContain("Ask by voice");
  });
  it("offers mute while voice is on and says what it is doing", () => {
    expect(stage(view({ voiceOn: true }))).toContain("Mute voice");
    expect(stage(view({ voiceOn: true, phase: "speaking" }))).toContain("Speaking");
    expect(stage(view({ phase: "listening" }))).toContain("Listening");
    expect(stage(view({ note: "Microphone permission is off. You can type instead." }))).toContain("Microphone permission is off");
  });
});

type Utt = { text: string; onend?: () => void; voice?: unknown };
const fakeSynth = (voices: { name: string; lang: string }[]) => {
  const spoken: Utt[] = [];
  return {
    spoken,
    synth: {
      getVoices: () => voices,
      speak: vi.fn((u: Utt) => spoken.push(u)),
      cancel: vi.fn(),
      addEventListener: () => {},
      removeEventListener: () => {},
    },
  };
};
const makeUtt = (text: string) => ({ text }) as Utt;

describe("browser voice", () => {
  it("speaks with the picked voice and resolves when the utterance ends", async () => {
    const { synth, spoken } = fakeSynth([{ name: "Microsoft Ravi", lang: "en-IN" }]);
    const v = createBrowserVoice(synth as never, makeUtt as never, 10);
    const done = v.speak("Hello.", "en");
    await vi.waitFor(() => expect(spoken).toHaveLength(1));
    expect((spoken[0].voice as { name: string }).name).toBe("Microsoft Ravi");
    spoken[0].onend?.();
    await done;
    v.stop();
    expect(synth.cancel).toHaveBeenCalled();
  });
  it("skips speech when there is no voice for the language", async () => {
    const { synth } = fakeSynth([]);
    const v = createBrowserVoice(synth as never, makeUtt as never, 10);
    expect(v.available("ta")).toBe(false);
    await v.speak("வணக்கம்.", "ta");
    expect(synth.speak).not.toHaveBeenCalled();
  });
  it("stop resolves a sentence that is still speaking", async () => {
    const { synth, spoken } = fakeSynth([{ name: "UK", lang: "en-GB" }]);
    const v = createBrowserVoice(synth as never, makeUtt as never, 10);
    const p = v.speak("A long sentence.", "en");
    await vi.waitFor(() => expect(spoken).toHaveLength(1));
    v.stop();
    await expect(p).resolves.toBeUndefined();
  });
});

describe("listening", () => {
  it("returns null when the browser has no speech recognition", () => {
    expect(createListener("en-IN", {} as never)).toBeNull();
  });
  it("explains errors in plain words", () => {
    expect(listenError("not-allowed")).toBe("Microphone permission is off. You can type instead.");
    expect(listenError("no-speech")).toBe("I didn't hear anything. Try again or type.");
    expect(listenError("network")).toBe("Voice input isn't working right now. You can type instead.");
  });
});

describe("routing answer text to speech", () => {
  it("speaks nothing while voice is off", () => {
    const q = createSentenceQueue();
    expect(routeDelta(q, false, "Hello there. ")).toEqual([]);
    expect(routeDelta(q, true, "Hi. ")).toEqual(["Hi."]);
  });
});

describe("chat input draft", () => {
  it("shows the words being heard in the input", () => {
    const html = renderToStaticMarkup(<ChatPanel messages={[]} status="idle" onSend={() => {}} onRetry={() => {}} draft="what is asta" />);
    expect(html).toContain('value="what is asta"');
  });
});
