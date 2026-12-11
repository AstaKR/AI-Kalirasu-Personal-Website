"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { useScrollFrame } from "@/components/motion/useScrollFrame";
import { sectionProgress } from "@/lib/scrollMath";

/** Wraps the career timeline and draws a glowing line that fills as you scroll through it. */
export default function TimelineProgress({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const update = useCallback(() => {
    const el = ref.current;
    if (!el || !line.current) return;
    const r = el.getBoundingClientRect();
    line.current.style.transform = `scaleY(${sectionProgress(r.top, r.height, window.innerHeight)})`;
  }, []);
  useScrollFrame(update);
  return (
    <div ref={ref} className="relative">
      <div className="timeline-line absolute left-4 top-0 h-full w-px bg-white/10 md:left-1/2" />
      <div
        ref={line}
        style={{ transform: "scaleY(0)" }}
        className="timeline-line absolute left-4 top-0 h-full w-px origin-top bg-gradient-to-b from-cyan via-blue to-cyan transition-transform duration-150 ease-out md:left-1/2"
      />
      {children}
    </div>
  );
}
