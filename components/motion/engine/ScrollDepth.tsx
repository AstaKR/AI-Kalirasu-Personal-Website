"use client";

import gsap from "gsap";
import { useEffect } from "react";
import { useMotionPrefs } from "../useMotionPrefs";
import { afterLoadIdle, saveDataOn } from "./idle";
import { loadScrollTrigger } from "./scroll";

const TRAVEL: Record<string, number> = { "1": 8, "2": 16, "3": 24 };

/** Moves decorative [data-depth] layers a little slower or faster than the page. Desktop only; never text. */
export default function ScrollDepth() {
  const { reducedMotion, finePointer } = useMotionPrefs();
  useEffect(() => {
    if (reducedMotion || !finePointer || saveDataOn() || innerWidth < 1024) return;
    let ctx: gsap.Context | null = null;
    let disposed = false;
    const cancel = afterLoadIdle(async () => {
      const ST = await loadScrollTrigger();
      if (!ST || disposed) return;
      ctx = gsap.context(() => {
        document.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => {
          const d = TRAVEL[el.dataset.depth ?? ""] ?? 0;
          if (!d) return;
          gsap.fromTo(el, { y: -d }, { y: d, ease: "none", scrollTrigger: { trigger: el.closest("section") ?? el, scrub: true } });
        });
      });
    });
    return () => {
      disposed = true;
      cancel();
      ctx?.revert();
    };
  }, [reducedMotion, finePointer]);
  return null;
}
