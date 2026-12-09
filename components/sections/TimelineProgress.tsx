"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";

/** Wraps the career timeline and draws a glowing line that fills as you scroll through it. */
export default function TimelineProgress({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 25 });
  return (
    <div ref={ref} className="relative">
      <div className="timeline-line absolute left-4 top-0 h-full w-px bg-white/10 md:left-1/2" />
      <motion.div
        style={{ scaleY }}
        className="timeline-line absolute left-4 top-0 h-full w-px origin-top bg-gradient-to-b from-cyan via-blue to-cyan md:left-1/2"
      />
      {children}
    </div>
  );
}
