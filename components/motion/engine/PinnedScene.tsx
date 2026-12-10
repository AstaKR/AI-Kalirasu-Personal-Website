"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { canPin, fitsPin, pinLength, sceneIndex } from "@/lib/motion";
import { useMotionPrefs } from "../useMotionPrefs";
import { afterLoadIdle, saveDataOn } from "./idle";
import { holdLayout, loadScrollTrigger } from "./scroll";

type Trigger = { kill: (revert?: boolean) => void };

/**
 * Pinned, scroll-driven scene. The server always renders the plain list (children) for every
 * device; on large mouse-driven screens with motion on, the list becomes a stage that steps
 * through one item at a time while the section is pinned. Anything else keeps the plain list.
 */
export function PinnedScene({ steps, labels, children }: { steps: number; labels: string[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const { reducedMotion, finePointer } = useMotionPrefs();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const env = () => ({ reducedMotion, finePointer, saveData: saveDataOn() });
    if (!canPin(env(), innerWidth, innerHeight)) return;

    const wrap = el.querySelector<HTMLElement>("[data-pin-wrap]")!;
    const items = () => Array.from(el.querySelectorAll<HTMLElement>("[data-pin-stage] ol > li"));
    const marks = () => Array.from(el.querySelectorAll<HTMLElement>("[data-pin-label]"));
    const fill = el.querySelector<HTMLElement>(".pin-fill");
    let trigger: Trigger | null = null;
    let active = -1;
    let disposed = false;

    const show = (i: number) => {
      if (i === active) return;
      active = i;
      items().forEach((li, k) => li.toggleAttribute("data-on", k === i));
      marks().forEach((m, k) => m.toggleAttribute("data-on", k === i));
      el.dataset.active = String(i);
    };
    const teardown = () => {
      trigger?.kill(true);
      trigger = null;
      active = -1;
      el.removeAttribute("data-pinned");
      el.removeAttribute("data-active");
      items().forEach((li) => li.removeAttribute("data-on"));
      marks().forEach((m) => m.removeAttribute("data-on"));
      if (fill) fill.style.transform = "";
    };
    const setup = async () => {
      // Deep links further down wait for this, so they measure the page with the pin spacer in place.
      const release = holdLayout();
      try {
        await build(); // ScrollTrigger inserts the pin spacer synchronously inside build()
      } finally {
        release();
      }
    };
    const build = async () => {
      const ST = await loadScrollTrigger();
      if (!ST || disposed || trigger || !canPin(env(), innerWidth, innerHeight)) return;
      el.querySelectorAll<HTMLElement>("[data-reveal]").forEach((r) => (r.dataset.shown = ""));
      el.setAttribute("data-pinned", "");
      const tallest = Math.max(...items().map((li) => li.offsetHeight));
      if (!fitsPin(tallest, innerHeight)) {
        el.removeAttribute("data-pinned");
        return;
      }
      show(0);
      trigger = ST.create({
        trigger: wrap,
        start: "top 88px",
        end: () => "+=" + pinLength(steps, innerHeight),
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (s) => {
          show(sceneIndex(s.progress, steps));
          if (fill) fill.style.transform = `scaleY(${s.progress})`;
        },
      });
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const ok = canPin(env(), innerWidth, innerHeight);
        if (!ok && trigger) teardown();
        else if (trigger) {
          const tallest = Math.max(...items().map((li) => li.offsetHeight));
          if (!fitsPin(tallest, innerHeight)) teardown();
        } else if (ok) void setup();
      }, 200);
    };

    const cancelIdle = afterLoadIdle(() => void setup());
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      cancelIdle();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      teardown();
    };
  }, [reducedMotion, finePointer, steps]);

  return (
    <div ref={root} data-pin-root="" className="relative">
      <div data-pin-wrap="" className="pin-wrap">
        <aside aria-hidden="true" className="pin-aside">
          <div className="pin-labels">
            {labels.map((l, i) => (
              <span key={i} data-pin-label="" className="pin-label">
                {l}
              </span>
            ))}
          </div>
          <div className="pin-rail">
            <span className="pin-fill" />
            {labels.map((_, i) => (
              <span key={i} className="pin-dot" style={{ top: `${(i / Math.max(1, steps - 1)) * 100}%` }} />
            ))}
          </div>
        </aside>
        <div data-pin-stage="">{children}</div>
        <div data-depth="2" aria-hidden="true" className="pin-glow" />
      </div>
    </div>
  );
}
