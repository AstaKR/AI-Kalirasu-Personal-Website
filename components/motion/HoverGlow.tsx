"use client";

import { useEffect } from "react";
import { useMotionPrefs } from "./useMotionPrefs";

const TARGET = ".glass-tile,[data-glow]";

/** One page-wide listener that lights glass tiles where the mouse points. Mouse devices only. */
export default function HoverGlow() {
  const { rich } = useMotionPrefs();
  useEffect(() => {
    if (!rich) return;
    let current: HTMLElement | null = null;
    let raf = 0;
    let last: PointerEvent | null = null;
    const clear = () => {
      current?.removeAttribute("data-glow-on");
      current = null;
    };
    const apply = () => {
      raf = 0;
      const e = last;
      if (!e) return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(TARGET) ?? null;
      if (el !== current) clear();
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      el.setAttribute("data-glow-on", "");
      current = el;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", clear);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", clear);
      cancelAnimationFrame(raf);
      clear();
    };
  }, [rich]);
  return null;
}
