"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { FAILSAFE_MS, HERO_STEPS, INTRO_KEY, introAction, type HeroStepId } from "@/lib/heroIntro";

gsap.registerPlugin(useGSAP);

const at = Object.fromEntries(HERO_STEPS.map((s) => [s.id, s.at])) as Record<HeroStepId, number>;
const SKIP_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/**
 * Plays the 9-step intro once per session. It only runs when the inline head script marked
 * <html data-intro="pending">, so the server HTML never differs between visitors.
 * Any wheel, touch, key or pointer press jumps straight to the end.
 */
export default function HeroIntro() {
  useGSAP(() => {
    const html = document.documentElement;
    const root = document.getElementById("top");
    if (html.dataset.intro !== "pending" || !root) return;

    const step = (id: HeroStepId) => root.querySelectorAll<HTMLElement | SVGElement>(`[data-hero-step="${id}"]`);
    const touched = root.querySelectorAll('[data-hero-step], .hero-letter, .hero-ring-draw, [data-hero-step="ctas"] .btn');
    const ease = "power3.out";

    const finish = () => {
      html.dataset.intro = "done";
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        /* private mode: the intro may replay, which is harmless */
      }
      gsap.set(touched, { clearProps: "opacity,transform,strokeDasharray,strokeDashoffset" });
    };

    // Too late to play before the CSS failsafe reveals the hero: show it at rest instead.
    if (introAction(performance.now()) === "finish") {
      finish();
      return;
    }

    const tl = gsap.timeline({ defaults: { ease }, onComplete: finish });

    // 1. dark screen; the veil is already at 0.85 from CSS
    tl.set(step("veil"), { opacity: 0.85 }, at.veil);
    // 2. particles
    tl.fromTo(step("particles"), { opacity: 0 }, { opacity: 1, duration: 0.9 }, at.particles);
    // 3. environment illuminates
    tl.to(step("veil"), { opacity: 0, duration: 1.1, ease: "power2.inOut" }, at.illuminate);
    tl.fromTo(step("illuminate"), { opacity: 0 }, { opacity: 1, duration: 1.3 }, at.illuminate);
    // 4. portrait settles with depth (transform only: the image itself is never hidden)
    tl.fromTo(step("portrait"), { scale: 1.04, y: 12 }, { scale: 1, y: 0, duration: 1.3 }, at.portrait);
    // 5. energy ring draws itself
    tl.set(step("ring"), { opacity: 1 }, at.ring);
    tl.fromTo(root.querySelectorAll(".hero-ring-draw"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, at.ring);
    // 6. name, letter by letter
    tl.set(step("name"), { opacity: 1 }, at.name);
    tl.fromTo(root.querySelectorAll(".hero-letter"), { opacity: 0, y: "0.35em" }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.045 }, at.name);
    // 7. headline, subtitle, intro, badges
    tl.fromTo(step("copy"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.09 }, at.copy);
    // 8. buttons
    tl.set(step("ctas"), { opacity: 1 }, at.ctas);
    tl.fromTo(step("ctas")[0]?.querySelectorAll(".btn") ?? [], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, at.ctas);
    // 9. orbit around the globe starts (its rotation is a CSS loop)
    tl.fromTo(step("orbit"), { opacity: 0 }, { opacity: 1, duration: 0.4 }, at.orbit);

    const skip = () => tl.progress(1);
    // If the timeline stalls (background tab: rAF pauses, the CSS clock does not), finish it just
    // before the failsafe fires so the two never fight.
    const guard = window.setTimeout(skip, Math.max(0, FAILSAFE_MS - 150 - performance.now()));
    SKIP_EVENTS.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }));
    return () => {
      window.clearTimeout(guard);
      SKIP_EVENTS.forEach((e) => window.removeEventListener(e, skip));
    };
  });
  return null;
}
