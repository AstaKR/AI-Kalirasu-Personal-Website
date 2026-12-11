"use client";

import { useSyncExternalStore } from "react";
import { getMotionPrefs } from "@/components/motion/prefs";

export type Capability = "none" | "lite" | "full";

let capability: Capability | undefined;

/** "none": no WebGL. "lite": WebGL but a phone / low-memory / data-saver device. "full": everything. */
export function detectCapability(): Capability {
  if (capability === undefined) {
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const { lite } = getMotionPrefs({
      reduced: false,
      finePointer: window.matchMedia("(pointer: fine)").matches,
      deviceMemory: nav.deviceMemory,
      saveData: nav.connection?.saveData,
    });
    capability = !webgl ? "none" : lite ? "lite" : "full";
  }
  return capability;
}

const noop = () => () => {};
/** Device 3D capability; "none" on the server and during hydration. */
export function useCapability(): Capability {
  return useSyncExternalStore<Capability>(noop, detectCapability, () => "none");
}
