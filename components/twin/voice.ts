// The twin's voice: the browser's built-in speech. A paid voice can replace it later behind
// the same TwinVoice shape.
import { pickVoice } from "./pickVoice";

export type TwinVoice = {
  /** Speaks one sentence. Resolves when it finishes, is stopped, or can't be spoken. */
  speak(text: string, lang: "en" | "ta"): Promise<void>;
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
): TwinVoice {
  let wordCb: () => void = () => {};
  const pending = new Set<() => void>();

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
      const voice = pickVoice(await voices(), lang);
      if (!voice || !text.trim()) return;
      await new Promise<void>((resolve) => {
        const finish = () => {
          pending.delete(finish);
          resolve();
        };
        pending.add(finish);
        const u = make(text);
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
      synth.cancel();
      for (const finish of [...pending]) finish();
    },
    available(lang) {
      return pickVoice(synth.getVoices(), lang) !== null;
    },
    onWord(cb) {
      wordCb = cb;
    },
  };
}
