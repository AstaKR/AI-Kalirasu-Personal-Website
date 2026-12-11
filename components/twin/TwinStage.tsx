"use client";

// The assistant's stage at the top of the chat panel: the 3D fox (passed in as children), the
// honest label and the voice controls. Presentational: everything it does comes in through `twin`.
import { Mic, Music, Play, Square, Volume2, VolumeX } from "lucide-react";
import type { ReactNode } from "react";
import type { TwinState } from "./twinState";

export type TwinView = {
  state: TwinState;
  caption?: string;
  listenerSupported: boolean;
  talk(): void;
  mute(): void;
  playGreeting(): void;
  micStart(): void;
  micStop(): void;
  dance(): void;
  /** False under reduced motion. */
  canDance: boolean;
};

type Props = { twin: TwinView; lang: "en" | "ta"; onLang(lang: "en" | "ta"): void; compact: boolean; children: ReactNode };

const btn =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-cyan/25 px-3 text-xs font-medium text-snow/90 transition-colors hover:border-cyan/60 hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan";

function status(s: TwinState): string {
  if (s.phase === "listening") return "Listening…";
  if (s.phase === "speaking" || s.phase === "greeting") return "Speaking";
  return s.note ?? "";
}

export default function TwinStage({ twin, lang, onLang, compact, children }: Props) {
  const { state } = twin;
  const listening = state.phase === "listening";

  return (
    <div
      className={
        compact
          ? "flex items-center gap-2 border-b border-cyan/15 px-3 py-2"
          : "flex flex-col items-center gap-2 border-b border-cyan/15 px-4 pt-1 pb-3"
      }
    >
      <div className={compact ? "w-28 shrink-0" : "w-full"}>{children}</div>
      <div className={compact ? "min-w-0 flex-1 space-y-2" : "flex w-full flex-col items-center gap-2"}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan/85">Kalirasu&apos;s AI assistant · AI voice</p>
        {twin.caption && !compact && state.phase === "greeting" && <p className="max-w-[34ch] text-center text-xs leading-relaxed text-mist">{twin.caption}</p>}

        <div className={`flex flex-wrap items-center gap-2 ${compact ? "" : "justify-center"}`}>
          {state.voiceOn ? (
            <button type="button" className={btn} onClick={twin.mute} aria-label="Mute voice">
              <VolumeX className="h-4 w-4" aria-hidden="true" /> Mute
            </button>
          ) : (
            <button type="button" className={`${btn} btn-primary border-transparent !text-white`} onClick={twin.talk}>
              <Volume2 className="h-4 w-4" aria-hidden="true" /> Talk to me
            </button>
          )}
          {twin.listenerSupported &&
            (listening ? (
              <button type="button" className={`${btn} border-ok/60 text-ok`} onClick={twin.micStop}>
                <Square className="h-3.5 w-3.5" aria-hidden="true" /> {compact ? "" : "Stop"}
              </button>
            ) : (
              <button type="button" className={btn} onClick={twin.micStart} aria-label="Ask by voice">
                <Mic className="h-4 w-4" aria-hidden="true" /> {compact ? "" : "Speak"}
              </button>
            ))}
          {twin.canDance && (
            <button type="button" className={btn} onClick={twin.dance} aria-label="Dance">
              <Music className="h-4 w-4" aria-hidden="true" />
              {compact ? "" : "Dance"}
            </button>
          )}
          {state.greeted && (
            <button type="button" className={btn} onClick={twin.playGreeting} aria-label="Play greeting">
              <Play className="h-3.5 w-3.5" aria-hidden="true" /> {compact ? "" : "Play greeting"}
            </button>
          )}
          <div role="group" aria-label="Voice language" className="flex overflow-hidden rounded-full border border-cyan/25">
            {(["en", "ta"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => onLang(l)}
                className={`min-h-11 cursor-pointer px-2.5 text-xs ${lang === l ? "bg-cyan/20 text-snow" : "text-mist hover:text-snow"}`}
              >
                {l === "en" ? (compact ? "EN" : "English") : compact ? "த" : "தமிழ்"}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="min-h-4 text-xs text-mist">
          {status(state)}
        </p>
        <details className="text-[10px] leading-snug text-mist/60">
          <summary className="cursor-pointer">Credits</summary>
          Fox model: PixelMannen (CC0). Rigging and animation: tomkranis; glTF: AsoboStudio, scurest (CC BY 4.0).
        </details>
      </div>
    </div>
  );
}
