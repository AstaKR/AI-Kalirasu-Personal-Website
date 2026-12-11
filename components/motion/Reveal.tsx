"use client";

import { useRef, type ReactNode } from "react";
import { useRevealOnce } from "./useRevealOnce";

/**
 * Fades and lifts its children into view once.
 * The hidden state lives in CSS (only under prefers-reduced-motion: no-preference), so the
 * server HTML is identical for every visitor, reduced-motion users never see it hidden,
 * and visitors without JavaScript see everything (see the <noscript> rule in layout).
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useRevealOnce(ref);
  return (
    <div ref={ref} data-reveal="" className={className} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}
