"use client";

import { getLenis } from "@/components/motion/engine/scroll";

export const SELECT_EVENT = "select-project";

/** Selects a project in the switcher, then brings its panel into view once it is shown. */
export function showProject(id: string) {
  window.dispatchEvent(new CustomEvent(SELECT_EVENT, { detail: { id } }));
  requestAnimationFrame(() => scrollToProject(id));
}

/** Lands the project's panel just below the fixed header. */
export function scrollToProject(id: string) {
  const el = document.getElementById(`projects-${id}`) ?? document.getElementById("projects");
  if (!el) return;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { offset: -88 });
  else {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
}
