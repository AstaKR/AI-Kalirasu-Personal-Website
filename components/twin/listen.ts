// Spoken questions through the browser's free speech recognition (Chrome, Edge, Safari).
export type Listener = {
  start(onInterim: (text: string) => void, onFinal: (text: string) => void, onError: (message: string) => void, onEnd?: () => void): void;
  stop(): void;
};

type RecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type WindowLike = { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };

export function listenError(code: string): string {
  if (code === "not-allowed" || code === "service-not-allowed") return "Microphone permission is off. You can type instead.";
  if (code === "no-speech") return "I didn't hear anything. Try again or type.";
  return "Voice input isn't working right now. You can type instead.";
}

export const canListen = (win: WindowLike = window as unknown as WindowLike) => !!(win.SpeechRecognition ?? win.webkitSpeechRecognition);

export function createListener(lang: "en-IN" | "ta-IN", win: WindowLike = window as unknown as WindowLike): Listener | null {
  const Ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  if (!Ctor) return null;
  let rec: InstanceType<RecognitionCtor> | null = null;
  return {
    start(onInterim, onFinal, onError, onEnd) {
      rec?.abort();
      const r = new Ctor();
      rec = r;
      r.lang = lang;
      r.interimResults = true;
      r.continuous = false;
      r.maxAlternatives = 1;
      let finalText = "";
      r.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) finalText += res[0].transcript;
          else interim += res[0].transcript;
        }
        onInterim((finalText + interim).trim());
      };
      r.onerror = (e) => {
        if (e.error !== "aborted") onError(listenError(e.error));
      };
      r.onend = () => {
        if (rec === r) rec = null;
        if (finalText.trim()) onFinal(finalText.trim());
        onEnd?.();
      };
      try {
        r.start();
      } catch {
        // e.g. already started, or the browser refused: say so and return the button to idle.
        if (rec === r) rec = null;
        onError(listenError("start"));
        onEnd?.();
      }
    },
    stop() {
      rec?.stop();
    },
  };
}
