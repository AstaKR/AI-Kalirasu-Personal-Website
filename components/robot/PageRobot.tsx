"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useMotionPrefs } from "@/components/motion/useMotionPrefs";
import { openChat, useActiveSection } from "@/components/nav";
import RobotDock from "./RobotDock";
import { readHidden, robotAllowed, writeHidden } from "./robotMotion";

// three.js and the model load in their own chunk, only once the page is ready.
const RobotScene = dynamic(() => import("./RobotScene"), { ssr: false });

// Every section the robot reacts to, in page order.
const SECTIONS = ["top", "about", "experience", "projects", "services", "products", "hire", "contact"];

let allowed: boolean | undefined;
function detectAllowed(): boolean {
  if (allowed === undefined) {
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    allowed = robotAllowed({ webgl, saveData: nav.connection?.saveData, deviceMemory: nav.deviceMemory });
  }
  return allowed;
}
const never = () => () => {};

const PHONE = "(max-width: 639px)";
const subscribePhone = (cb: () => void) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const subscribeVisible = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};

const storage = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

/** The robot that lives above the chat button and reacts as the visitor scrolls. */
export default function PageRobot({ chatOpen }: { chatOpen: boolean }) {
  const ok = useSyncExternalStore(never, detectAllowed, () => false);
  const phone = useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE).matches, () => false);
  const tabHidden = useSyncExternalStore(subscribeVisible, () => document.hidden, () => false);
  const { reducedMotion } = useMotionPrefs();
  const section = useActiveSection(SECTIONS);
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(() => typeof window !== "undefined" && readHidden(storage()));

  // Appear only after the page has loaded and the browser is idle, so first paint is untouched.
  useEffect(() => {
    if (!ok) return;
    const hasIdle = typeof window.requestIdleCallback === "function";
    let handle = 0;
    const start = () => {
      handle = hasIdle
        ? window.requestIdleCallback(() => setReady(true), { timeout: 4000 })
        : window.setTimeout(() => setReady(true), 800);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (!handle) return;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, [ok]);

  if (!ok || !ready) return null;
  const setHiddenSaved = (v: boolean) => {
    writeHidden(storage(), v);
    setHidden(v);
  };
  return (
    <RobotDock
      hidden={hidden}
      chatOpen={chatOpen}
      phone={phone}
      onOpen={() => openChat()}
      onHide={() => setHiddenSaved(true)}
      onShow={() => setHiddenSaved(false)}
    >
      <RobotScene section={section} reduced={reducedMotion} paused={chatOpen || tabHidden} />
    </RobotDock>
  );
}
