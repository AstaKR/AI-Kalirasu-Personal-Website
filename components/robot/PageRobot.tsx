"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useMotionPrefs } from "@/components/motion/useMotionPrefs";
import { useActiveSection } from "@/components/nav";
import { onFirstInteraction } from "@/components/three/firstInteraction";
import RobotDock from "./RobotDock";
import { ROBOT_MEDIA, readHidden, robotAllowed, writeHidden } from "./robotMotion";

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

const subscribeWide = (cb: () => void) => {
  const m = window.matchMedia(ROBOT_MEDIA);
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

/** The robot that lives in the corner of wide screens and reacts as the visitor scrolls. */
export default function PageRobot({ chatOpen }: { chatOpen: boolean }) {
  // Only on wide screens: on tablets and small laptops it would sit over the page's text.
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(ROBOT_MEDIA).matches, () => false);
  const tabHidden = useSyncExternalStore(subscribeVisible, () => document.hidden, () => false);
  const { reducedMotion } = useMotionPrefs();
  const section = useActiveSection(SECTIONS);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // Move keyboard focus to the other toggle after hide/show, so it is never dropped.
  const [toggled, setToggled] = useState(false);
  const [hidden, setHidden] = useState(() => typeof window !== "undefined" && readHidden(storage()));

  // Check the device and appear only after the page has loaded and the browser is idle,
  // so first paint and hydration are untouched.
  useEffect(() => {
    const hasIdle = typeof window.requestIdleCallback === "function";
    let handle = 0;
    let waitForVisitor = () => {};
    // After load, wait for the visitor to move, scroll, touch or press a key (or 6 s), then idle time,
    // so three.js never competes with the first seconds of the page.
    const start = () => {
      waitForVisitor = onFirstInteraction(window, () => {
        handle = hasIdle
          ? window.requestIdleCallback(() => setReady(detectAllowed()), { timeout: 4000 })
          : window.setTimeout(() => setReady(detectAllowed()), 800);
      }, 6000);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      waitForVisitor();
      if (!handle) return;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, []);

  if (!ready || failed || !wide) return null;
  const setHiddenSaved = (v: boolean) => {
    writeHidden(storage(), v);
    setHidden(v);
    setToggled(true);
  };
  return (
    <RobotDock
      hidden={hidden}
      chatOpen={chatOpen}
      focusToggle={toggled}
      onHide={() => setHiddenSaved(true)}
      onShow={() => setHiddenSaved(false)}
    >
      <RobotScene section={section} reduced={reducedMotion} paused={chatOpen || tabHidden} onError={() => setFailed(true)} />
    </RobotDock>
  );
}
