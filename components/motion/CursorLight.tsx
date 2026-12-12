"use client";

import { useEffect, useRef } from "react";
import { useMotionPrefs } from "./useMotionPrefs";

/** Soft cyan light that follows the mouse. Desktop with a mouse only; off with reduced motion. */
export function CursorLight() {
  const { rich } = useMotionPrefs();
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rich) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          if (el.current) el.current.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`;
        });
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [rich]);

  if (!rich) return null;
  return (
    <div
      ref={el}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(255,154,77,0.10),transparent_60%)] will-change-transform"
      style={{ transform: "translate3d(-600px, -600px, 0)" }}
    />
  );
}
