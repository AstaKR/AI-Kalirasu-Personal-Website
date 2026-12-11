"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMotionPrefs } from "@/components/motion/useMotionPrefs";
import { useCapability } from "@/components/three/capability";
import { onFirstInteraction } from "@/components/three/firstInteraction";

const ParticleField = dynamic(() => import("@/components/three/ParticleField"), { ssr: false });

/**
 * WebGL particles for capable desktops only (full tier, motion allowed). Loads after the page
 * has finished loading and the visitor first moves, scrolls or presses a key (or 4 s pass), and pauses while the hero is off-screen.
 * Everyone else keeps the CSS starfield underneath.
 */
export default function HeroParticles() {
  const cap = useCapability();
  const { reducedMotion } = useMotionPrefs();
  const wanted = cap === "full" && !reducedMotion;
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = box.current;
    if (!wanted || !el) return;
    const hasIdle = typeof window.requestIdleCallback === "function";
    let handle = 0;
    let waitForVisitor = () => {};
    // After load, wait for the visitor to move, scroll or press a key (or 4 s), then for idle time.
    const start = () => {
      waitForVisitor = onFirstInteraction(window, () => {
        handle = hasIdle ? window.requestIdleCallback(() => setReady(true), { timeout: 3000 }) : window.setTimeout(() => setReady(true), 500);
      }, 4000);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => {
      window.removeEventListener("load", start);
      waitForVisitor();
      io.disconnect();
      if (!handle) return;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, [wanted]);

  return <div ref={box} className="absolute inset-0">{wanted && ready && <ParticleField active={visible} />}</div>;
}
