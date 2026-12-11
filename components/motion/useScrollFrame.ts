"use client";

import { useEffect } from "react";

/**
 * Calls `onFrame` at most once per animation frame while the page scrolls or resizes (and once at
 * start). Use it to write a style directly, so scrolling never re-renders React.
 */
export function useScrollFrame(onFrame: () => void) {
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      onFrame();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [onFrame]);
}
