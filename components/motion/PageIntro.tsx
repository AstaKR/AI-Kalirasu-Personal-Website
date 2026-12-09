"use client";

import { motion } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

/** Loading transition: a thin cyan line sweeps across the top once. It never covers content. */
export function PageIntro() {
  const { reducedMotion } = useMotionPrefs();
  if (reducedMotion) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-blue via-cyan to-snow"
      initial={{ scaleX: 0, opacity: 1 }}
      animate={{ scaleX: 1, opacity: 0 }}
      transition={{ scaleX: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.3, delay: 0.6 } }}
    />
  );
}
