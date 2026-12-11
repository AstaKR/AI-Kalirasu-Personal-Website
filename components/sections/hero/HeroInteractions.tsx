"use client";

import gsap from "gsap";
import { useEffect } from "react";
import { useMotionPrefs } from "@/components/motion/useMotionPrefs";

/** px of travel per depth layer: 1 = portrait plate, 2 = light, 3 = particles. */
const DEPTH = { 1: 10, 2: 18, 3: 28 } as const;

/**
 * Desktop (mouse): layered parallax and a glare that follows the pointer.
 * Touch: gentle scroll depth on the plate, and a tap on the plate sends a ripple around the ring.
 * Reduced motion: nothing.
 */
export default function HeroInteractions() {
  const { rich, reducedMotion, finePointer } = useMotionPrefs();

  useEffect(() => {
    const root = document.getElementById("top");
    const plate = root?.querySelector<HTMLElement>("[data-hero-plate]");
    if (!root || !plate || reducedMotion) return;
    const cleanups: (() => void)[] = [];

    // Pause the hero's looping CSS animations while it is out of view.
    const io = new IntersectionObserver(([e]) => root.toggleAttribute("data-offscreen", !e.isIntersecting));
    io.observe(root);
    cleanups.push(() => io.disconnect());

    // Tap / click ripple along the energy ring (all devices).
    const ripple = root.querySelector<SVGElement>(".hero-ring-ripple");
    let rippleTimer = 0;
    const onTap = () => {
      if (!ripple) return;
      ripple.classList.remove("ripple");
      void ripple.getBoundingClientRect(); // restart the CSS animation
      ripple.classList.add("ripple");
      window.clearTimeout(rippleTimer);
      rippleTimer = window.setTimeout(() => ripple.classList.remove("ripple"), 900);
    };
    plate.addEventListener("pointerdown", onTap);
    cleanups.push(() => {
      plate.removeEventListener("pointerdown", onTap);
      window.clearTimeout(rippleTimer);
    });

    if (rich) {
      const movers = ([1, 2, 3] as const).flatMap((d) =>
        Array.from(root.querySelectorAll<HTMLElement>(`[data-parallax="${d}"]`)).map((el) => ({
          d,
          x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }),
        })),
      );
      const glare = root.querySelector<HTMLElement>("[data-hero-glare]");
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(-nx * 2 * DEPTH[m.d]);
          m.y(-ny * 2 * DEPTH[m.d]);
        });
        if (glare) {
          const r = plate.getBoundingClientRect();
          const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
          gsap.to(glare, { left: `${((e.clientX - r.left) / r.width) * 100}%`, opacity: inside ? 1 : 0, duration: 0.4, overwrite: true });
        }
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => window.removeEventListener("pointermove", onMove));
    } else if (!finePointer) {
      // Touch: the plate drifts slightly slower than the page while the hero is on screen.
      const layer = root.querySelector<HTMLElement>('[data-parallax="1"]');
      let raf = 0;
      const onScroll = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const y = window.scrollY;
          if (layer && y < root.offsetHeight) gsap.set(layer, { y: y * 0.15 });
        });
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => {
        window.removeEventListener("scroll", onScroll);
        cancelAnimationFrame(raf);
      });
    }

    return () => cleanups.forEach((c) => c());
  }, [rich, reducedMotion, finePointer]);

  return null;
}
