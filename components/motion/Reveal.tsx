"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fades and lifts its children into view once.
 * The hidden state lives in CSS (only under prefers-reduced-motion: no-preference), so the
 * server HTML is identical for every visitor, reduced-motion users never see it hidden,
 * and visitors without JavaScript see everything (see the <noscript> rule in layout).
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.shown = "";
        io.disconnect();
      },
      { rootMargin: "0px 0px -80px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-reveal="" className={className} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}
