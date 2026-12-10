"use client";

// Loaded only when the chat opens: connects the twin to the chat through a bridge.
import { useEffect, useState } from "react";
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
  const twin = useTwin({ onHeard, onInterim });

  useEffect(() => {
    onBridge(twin.bridge);
    return () => onBridge(null);
  }, [onBridge, twin.bridge]);

  return (
    <TwinStage
      twin={{
        state: twin.state,
        mouth: twin.mouth,
        caption: twin.caption,
        listenerSupported: twin.listenerSupported,
        talk: twin.talk,
        mute: twin.mute,
        playGreeting: twin.replayGreeting,
        micStart: () => twin.micStart(lang),
        micStop: twin.micStop,
      }}
      lang={lang}
      onLang={setLang}
      compact={compact}
    />
  );
}
