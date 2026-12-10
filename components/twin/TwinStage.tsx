"use client";

// The twin's stage at the top of the chat panel: the animated face, the honest label and
// the voice controls. Presentational: everything it does comes in through `twin`.
import { Mic, Play, Square, Volume2, VolumeX } from "lucide-react";
import TwinFace from "./face/TwinFace";
import type { TwinState } from "./twinState";

export type TwinView = {
  state: TwinState;
  mouth: () => number;
  caption?: string;
  listenerSupported: boolean;
  talk(): void;
  mute(): void;
  playGreeting(): void;
  micStart(): void;
  micStop(): void;
};

type Props = { twin: TwinView; lang: "en" | "ta"; onLang(lang: "en" | "ta"): void; compact: boolean };

const btn =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-cyan/25 px-3 text-xs font-medium text-snow/90 transition-colors hover:border-cyan/60 hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan";

function status(s: TwinState): string {
  if (s.phase === "listening") return "Listening…";
  if (s.phase === "speaking" || s.phase === "greeting") return "Speaking";
  return s.note ?? "";
}

export default function TwinStage({ twin, lang, onLang, compact }: Props) {
  const { state } = twin;
  const listening = state.phase === "listening";

  return (
    <div
      className={
        compact
          ? "flex items-center gap-3 border-b border-cyan/15 px-4 py-3"
          : "flex flex-col items-center gap-3 border-b border-cyan/15 px-5 pt-4 pb-3"
      }
    >
      <TwinFace mouth={twin.mouth} phase={state.phase} size={compact ? 84 : 156} />
      <div className={compact ? "min-w-0 flex-1 space-y-2" : "flex w-full flex-col items-center gap-2"}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan/85">AI twin of Kalirasu · AI voice</p>
        {twin.caption && !compact && <p className="max-w-[34ch] text-center text-xs leading-relaxed text-mist">{twin.caption}</p>}

        <div className={`flex flex-wrap items-center gap-2 ${compact ? "" : "justify-center"}`}>
          {state.voiceOn ? (
            <button type="button" className={btn} onClick={twin.mute}>
              <VolumeX className="h-4 w-4" aria-hidden="true" /> Mute voice
            </button>
          ) : (
            <button type="button" className={`${btn} btn-primary border-transparent !text-bg`} onClick={twin.talk}>
              <Volume2 className="h-4 w-4" aria-hidden="true" /> Talk to me
            </button>
          )}
          {twin.listenerSupported &&
            (listening ? (
              <button type="button" className={`${btn} border-ok/60 text-ok`} onClick={twin.micStop}>
                <Square className="h-3.5 w-3.5" aria-hidden="true" /> Stop listening
              </button>
            ) : (
              <button type="button" className={btn} onClick={twin.micStart}>
                <Mic className="h-4 w-4" aria-hidden="true" /> Ask by voice
              </button>
            ))}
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
                className={`min-h-11 cursor-pointer px-3 text-xs ${lang === l ? "bg-cyan/20 text-snow" : "text-mist hover:text-snow"}`}
              >
                {l === "en" ? "English" : "தமிழ்"}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="min-h-4 text-xs text-mist">
          {status(state)}
        </p>
      </div>
    </div>
  );
}
