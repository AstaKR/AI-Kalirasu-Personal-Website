"use client";

import gsap from "gsap";
import { useEffect } from "react";
import { setLenis } from "./scroll";
import { SMOOTH_SCROLL_MEDIA } from "./smoothScrollMedia";

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock.
 * Only for mouse users who allow motion, and loaded on demand so other visitors never download it.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (!window.matchMedia(SMOOTH_SCROLL_MEDIA).matches) return;
    let stop = () => {};
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -70 } });
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
      stop = () => {
        gsap.ticker.remove(tick);
        setLenis(null);
        lenis.destroy();
      };
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, []);
  return null;
}
