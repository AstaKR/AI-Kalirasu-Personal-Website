"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { getMotionPrefs } from "@/components/motion/prefs";
import RobotStatic from "./RobotStatic";

// While the 3D chunk downloads, keep showing a placeholder instead of an empty box.
const Robot3D = dynamic(() => import("./Robot3D"), { ssr: false, loading: () => <RobotStatic /> });
const NetworkGlobe = dynamic(() => import("./NetworkGlobe"), { ssr: false, loading: () => <GlobeGlow /> });

/** Default globe placeholder: a soft cyan glow. */
function GlobeGlow() {
  return <div className="h-full bg-[radial-gradient(circle,rgba(25,182,255,0.25),transparent_65%)]" />;
}

type Capability = "none" | "lite" | "full";

let capability: Capability | undefined;
/** "none": no WebGL. "lite": WebGL but a phone / low-memory / data-saver device. "full": everything. */
function detectCapability(): Capability {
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
function useCapability() {
  return useSyncExternalStore<Capability>(noop, detectCapability, () => "none");
}

/**
 * Loads a 3D scene only when it scrolls near the viewport and the browser is idle,
 * and pauses rendering while it is off-screen. The robot is replaced with a static
 * SVG on lite devices; without WebGL the robot is the SVG and the globe a soft glow.
 */
export function Scene({ kind }: { kind: "robot" | "globe" }) {
  const cap = useCapability();
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);

  const wants3D = cap === "full" || (cap === "lite" && kind === "globe");

  useEffect(() => {
    const el = box.current;
    if (!el || !wants3D) return;
    // Start 3D only after the page has fully loaded and the browser is idle, so three.js
    // never competes with first paint and hydration. Safari has no requestIdleCallback.
    const hasIdle = typeof window.requestIdleCallback === "function";
    let idle = 0;
    let near = false;
    let scheduled = false;
    const start = () => setReady(true);
    const schedule = () => {
      if (scheduled || !near || document.readyState !== "complete") return;
      scheduled = true;
      idle = hasIdle ? window.requestIdleCallback(start, { timeout: 3000 }) : window.setTimeout(start, 500);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          near = true;
          schedule();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    window.addEventListener("load", schedule);
    return () => {
      io.disconnect();
      window.removeEventListener("load", schedule);
      if (!idle) return;
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [wants3D]);

let content: ReactNode;
  if (wants3D && ready) content = kind === "robot" ? <Robot3D active={visible} /> : <NetworkGlobe active={visible} />;
  else content = kind === "robot" ? <RobotStatic /> : <GlobeGlow />;

  return (
    <div ref={box} className="h-full w-full">
      {content}
    </div>
  );
}
