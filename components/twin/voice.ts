// The twin's voice: the browser's built-in speech. A paid voice can replace it later behind
// the same TwinVoice shape.
import { pickVoice } from "./pickVoice";

export type TwinVoice = {
  /** Speaks one sentence. Resolves when it finishes or is stopped: true if it was spoken,
   *  false if there was no voice for it or it was stopped first. */
  speak(text: string, lang: "en" | "ta"): Promise<boolean>;
  stop(): void;
  available(lang: "en" | "ta"): boolean;
  /** Called as each word starts (and when a sentence starts). */
  onWord(cb: () => void): void;
};

type Synth = Pick<SpeechSynthesis, "getVoices" | "speak" | "cancel" | "addEventListener" | "removeEventListener">;
type MakeUtterance = (text: string) => SpeechSynthesisUtterance;

export function createBrowserVoice(
  synth: Synth = window.speechSynthesis,
  make: MakeUtterance = (t) => new SpeechSynthesisUtterance(t),
  waitMs = 1000,
  /** How long a sentence may take before we stop waiting for it (Chrome sometimes never ends one). */
  maxMs: (text: string) => number = (text) => 5000 + text.length * 110,
): TwinVoice {
  let wordCb: () => void = () => {};
  let epoch = 0;
  // Each speaking sentence: its finish callback, holding the utterance so it isn't garbage-collected.
  const pending = new Map<() => void, SpeechSynthesisUtterance>();

  // Some browsers load their voice list a moment after the page.
  const voices = async () => {
    const now = synth.getVoices();
    if (now.length) return now;
    await new Promise<void>((resolve) => {
      const done = () => {
        synth.removeEventListener("voiceschanged", done);
        resolve();
      };
      synth.addEventListener("voiceschanged", done);
      setTimeout(done, waitMs);
    });
    return synth.getVoices();
  };

  return {
    async speak(text, lang) {
      const my = epoch;
      const list = await voices();
      if (my !== epoch) return false;
      const voice = pickVoice(list, lang);
      if (!voice || !text.trim()) return false;
      return new Promise<boolean>((resolve) => {
        const u = make(text);
        const finish = () => {
          clearTimeout(timer);
          pending.delete(finish);
          resolve(my === epoch);
        };
        const timer = setTimeout(finish, maxMs(text));
        pending.set(finish, u);
        u.voice = voice;
        u.lang = voice.lang;
        u.rate = 1;
        u.pitch = 1;
        u.onstart = () => wordCb();
        u.onboundary = (e) => {
          if (!e.name || e.name === "word") wordCb();
        };
        u.onend = finish;
        u.onerror = finish;
        synth.speak(u);
      });
    },
    stop() {
      epoch++;
      synth.cancel();
      for (const finish of [...pending.keys()]) finish();
    },
    available(lang) {
      return pickVoice(synth.getVoices(), lang) !== null;
    },
    onWord(cb) {
      wordCb = cb;
    },
  };
}
