"use client";

// Loaded only when the chat opens: connects the fox assistant to the chat through a bridge.
import { useEffect, useState } from "react";
import Fox3D from "./fox/Fox3D";
import { modeFor } from "./fox/foxMotion";
import TwinStage from "./TwinStage";
import { useTwin, type TwinBridge } from "./useTwin";

type Props = {
  /** Receives the bridge on mount and null on unmount. */
  onBridge(bridge: TwinBridge | null): void;
  onHeard(text: string): void;
  onInterim(text: string): void;
  compact: boolean;
};

export default function TwinDock({ onBridge, onHeard, onInterim, compact }: Props) {
  const [lang, setLang] = useState<"en" | "ta">("en");
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const twin = useTwin({ onHeard, onInterim });

  useEffect(() => {
    onBridge(twin.bridge);
    return () => onBridge(null);
  }, [onBridge, twin.bridge]);

  return (
    <TwinStage
      twin={{
        state: twin.state,
        caption: twin.caption,
        listenerSupported: twin.listenerSupported,
        talk: twin.talk,
        mute: twin.mute,
        playGreeting: twin.replayGreeting,
        micStart: () => twin.micStart(lang),
        micStop: twin.micStop,
        dance: twin.dance,
        canDance: !reduced,
      }}
      lang={lang}
      onLang={setLang}
      compact={compact}
    >
      <Fox3D mode={modeFor(twin.state)} talk={twin.mouth} height={compact ? 96 : 170} reduced={reduced} />
    </TwinStage>
  );
}
