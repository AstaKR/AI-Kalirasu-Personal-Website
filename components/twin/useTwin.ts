"use client";

// The twin's controller: speaks streamed answers sentence by sentence, plays the greeting,
// listens for spoken questions and keeps the face's mouth in step.
import { detectLanguage } from "@/lib/language";
import { useEffect, useReducer, useState, type Dispatch } from "react";
import { twinAudio } from "./config";
import { DANCE_SECONDS } from "./fox/foxMotion";
import { canListen, createListener, type Listener } from "./listen";
import { createMouth } from "./mouth";
import { createSentenceQueue } from "./sentences";
import { escapeAction, initialTwin, twinReducer, type TwinEvent, type TwinState } from "./twinState";
import { createBrowserVoice, type TwinVoice } from "./voice";

export const GREETING_TEXT =
  "Hi! I'm Kalirasu's AI assistant. Ask me about his experience, his projects or how he can help you.";
const TAMIL_NOTE = "This device has no Tamil voice, so Tamil answers are shown as text.";
export const NO_VOICE_NOTE = "This device has no voice for this, so answers are shown as text.";

type Queue = ReturnType<typeof createSentenceQueue>;

/** Sentences ready to speak from one streamed piece. Nothing is queued while voice is off. */
export const routeDelta = (q: Queue, voiceOn: boolean, delta: string): string[] => (voiceOn ? q.push(delta) : []);

/** What the chat calls into. */
export type TwinBridge = {
  voiceOn(): boolean;
  onDelta(text: string): void;
  onSettled(ok: boolean, failText?: string): void;
  stopSpeech(): void;
  /** A new question or retry is starting: speak its answer even after an earlier stop. */
  restart(): void;
  escape(): "stopSpeech" | "close";
};

type Opts = { onHeard(text: string): void; onInterim(text: string): void };

// Survives the chat panel closing and reopening, but not a page reload.
let remembered: Pick<TwinState, "greeted" | "voiceOn"> = { greeted: false, voiceOn: false };

export function rememberTwin(state: TwinState): void {
  // Voice stays on only once the greeting was heard; otherwise the visitor starts with "Talk to me" again.
  remembered = { greeted: state.greeted, voiceOn: state.greeted && state.voiceOn };
}

/** The assistant's state when the chat opens: greeted and voice as last left, otherwise fresh. */
export function restoredTwin(): TwinState {
  return { ...initialTwin, ...remembered };
}

export function useTwin(opts: Opts) {
  const [state, dispatch] = useReducer(twinReducer, undefined, restoredTwin);
  // Closing the chat unmounts the assistant; remember the greeting and voice choice for this page load.
  useEffect(() => rememberTwin(state), [state]);
  const [caption, setCaption] = useState<string>();
  const [listenerSupported] = useState(() => typeof window !== "undefined" && canListen());

  const [api] = useState(() => createTwinController(dispatch, setCaption));
  useEffect(() => api.sync(state, opts));

  // Speech stops when the tab is hidden and when the panel closes.
  useEffect(() => {
    const onVis = () => document.visibilityState === "hidden" && api.bridge.stopSpeech();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      api.dispose();
    };
  }, [api]);

  return { state, caption, listenerSupported, ...api };
}

function browserVoice(): TwinVoice | null {
  const ok = typeof window !== "undefined" && typeof window.speechSynthesis !== "undefined";
  return ok ? createBrowserVoice() : null;
}

export function createTwinController(
  dispatch: Dispatch<TwinEvent>,
  setCaption: (text: string) => void,
  makeVoice: () => TwinVoice | null = browserVoice,
) {
  // The latest state and callbacks from the component, kept current by an effect.
  const live: { state: TwinState; opts: Opts } = { state: initialTwin, opts: { onHeard() {}, onInterim() {} } };
  const mouth = createMouth();
  const now = () => performance.now();
  let voice: TwinVoice | null = null;
  let queue = createSentenceQueue();
  let gen = 0;
  let pending = 0;
  let chain: Promise<void> = Promise.resolve();
  let greeting: { stop(): void } | null = null;
  let listener: Listener | null = null;
  let danceAfter = false;
  // Set when the visitor stops the speech; the rest of that answer stays silent.
  let silenced = false;
  // Set once the device turns out to have no voice at all.
  let noVoice = false;
  let danceTimer: ReturnType<typeof setTimeout> | undefined;

  const dance = () => {
    clearTimeout(danceTimer);
    dispatch({ type: "dance" });
    danceTimer = setTimeout(() => dispatch({ type: "danceEnd" }), DANCE_SECONDS * 1000);
  };

  const getVoice = () => {
    if (!voice) {
      voice = makeVoice();
      voice?.onWord(() => mouth.word(now()));
    }
    return voice;
  };

  // Stops everything being said, without touching the twin's state.
  const halt = () => {
    gen++;
    voice?.stop();
    greeting?.stop();
    greeting = null;
    queue = createSentenceQueue();
    pending = 0;
    chain = Promise.resolve();
    danceAfter = false;
    clearTimeout(danceTimer);
    mouth.stop(now());
  };

  const stopSpeech = () => {
    silenced = true;
    const wasGreeting = live.state.phase === "greeting";
    halt();
    if (wasGreeting) dispatch({ type: "greetingEnd" });
    dispatch({ type: "stop" });
  };

  const enqueue = (sentence: string) => {
    const v = getVoice();
    if (!v || silenced || noVoice) return;
    const lang = detectLanguage(sentence);
    if (lang === "ta" && !v.available("ta")) {
      dispatch({ type: "note", text: TAMIL_NOTE });
      return;
    }
    const my = gen;
    pending++;
    dispatch({ type: "speak" });
    chain = chain
      .then(async () => {
        if (my !== gen || noVoice) return;
        const spoken = await v.speak(sentence, lang);
        if (!spoken && my === gen && !v.available("en") && !v.available("ta")) {
          noVoice = true;
          dispatch({ type: "note", text: NO_VOICE_NOTE });
        }
      })
      .finally(() => {
        if (my !== gen) return;
        pending--;
        if (pending === 0) {
          mouth.stop(now());
          dispatch({ type: "spoken" });
          // A little dance once a spoken answer has finished.
          if (danceAfter) {
            danceAfter = false;
            dance();
          }
        }
      });
  };

  const playGreeting = () => {
    halt();
    const my = gen;
    setCaption(GREETING_TEXT);
    const end = () => {
      if (my !== gen) return;
      greeting = null;
      mouth.stop(now());
      dispatch({ type: "greetingEnd" });
      dispatch({ type: "spoken" });
    };
    const speakText = () => {
      const v = getVoice();
      if (!v) return end();
      greeting = { stop: () => v.stop() };
      void v.speak(GREETING_TEXT, "en").then(end);
    };
    if (!twinAudio.greeting) return speakText();

    // His recorded voice: the mouth follows the recording's loudness.
    const audio = new Audio(twinAudio.greeting);
    let raf = 0;
    let ctx: AudioContext | null = null;
    try {
      ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaElementSource(audio).connect(analyser);
      analyser.connect(ctx.destination);
      const buf = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (const b of buf) sum += ((b - 128) / 128) ** 2;
        mouth.level(Math.min(1, Math.sqrt(sum / buf.length) * 5), now());
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    } catch {
      ctx = null;
    }
    const cleanup = () => {
      cancelAnimationFrame(raf);
      void ctx?.close();
    };
    greeting = {
      stop: () => {
        audio.pause();
        cleanup();
      },
    };
    audio.onended = () => {
      cleanup();
      end();
    };
    const fail = () => {
      cleanup();
      if (my === gen) speakText();
    };
    audio.onerror = fail;
    audio.play().catch(fail);
  };

  return {
    sync: (state: TwinState, opts: Opts) => {
      live.state = state;
      live.opts = opts;
    },
    mouth: () => mouth.value(now()),
    bridge: {
      voiceOn: () => live.state.voiceOn,
      onDelta: (d: string) => {
        if (!silenced) routeDelta(queue, live.state.voiceOn, d).forEach(enqueue);
      },
      onSettled: (ok: boolean, failText?: string) => {
        if (!live.state.voiceOn || silenced) return;
        if (ok) {
          danceAfter = true;
          queue.flush().forEach(enqueue);
          if (pending === 0 && danceAfter) {
            danceAfter = false;
            dance();
          }
          return;
        }
        halt();
        if (failText) {
          const q = createSentenceQueue();
          [...q.push(failText), ...q.flush()].forEach(enqueue);
        }
        else dispatch({ type: "stop" });
      },
      stopSpeech,
      restart: () => {
        halt();
        silenced = false;
        dispatch({ type: "stop" });
      },
      escape: () => {
        if (live.state.phase === "listening") {
          listener?.stop();
          return "stopSpeech" as const;
        }
        const action = escapeAction(live.state);
        if (action === "stopSpeech") stopSpeech();
        return action;
      },
    } satisfies TwinBridge,
    talk: () => {
      const first = !live.state.greeted;
      dispatch({ type: "talk" });
      if (first) playGreeting();
    },
    replayGreeting: () => {
      dispatch({ type: "talk" });
      dispatch({ type: "speak" });
      playGreeting();
    },
    mute: () => {
      halt();
      dispatch({ type: "mute" });
    },
    micStart: (lang: "en" | "ta") => {
      stopSpeech();
      const l = createListener(lang === "ta" ? "ta-IN" : "en-IN");
      if (!l) return;
      listener = l;
      dispatch({ type: "listen" });
      l.start(
        (t) => live.opts.onInterim(t),
        (t) => live.opts.onHeard(t),
        (message) => dispatch({ type: "note", text: message }),
        () => {
          if (listener === l) listener = null;
          live.opts.onInterim("");
          dispatch({ type: "heard" });
        },
      );
    },
    micStop: () => listener?.stop(),
    dance,
    dispose: () => {
      halt();
      listener?.stop();
    },
  };
}
