"use client";

import { useSyncExternalStore } from "react";
import { getMotionPrefs, SERVER_PREFS, type MotionPrefs } from "./prefs";

const REDUCED = "(prefers-reduced-motion: reduce)";
const FINE = "(pointer: fine)";

let cached: { key: string; prefs: MotionPrefs } | undefined;

function read(): MotionPrefs {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const env = {
    reduced: window.matchMedia(REDUCED).matches,
    finePointer: window.matchMedia(FINE).matches,
    deviceMemory: nav.deviceMemory,
    saveData: nav.connection?.saveData,
  };
  const key = JSON.stringify(env);
  if (cached?.key !== key) cached = { key, prefs: getMotionPrefs(env) };
  return cached.prefs;
}

function subscribe(onChange: () => void) {
  const lists = [window.matchMedia(REDUCED), window.matchMedia(FINE)];
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
}

/** Device motion preferences; the server and hydration render use the calmest setting. */
export function useMotionPrefs(): MotionPrefs {
  return useSyncExternalStore(subscribe, read, () => SERVER_PREFS);
}
