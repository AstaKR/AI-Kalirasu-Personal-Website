/** The hero's 9-step intro (from the Stage 3 brief), in seconds from start. */
export const HERO_STEPS = [
  { id: "veil", at: 0 },
  { id: "particles", at: 0.1 },
  { id: "illuminate", at: 0.3 },
  { id: "portrait", at: 0.5 },
  { id: "ring", at: 0.9 },
  { id: "name", at: 1.1 },
  { id: "copy", at: 1.5 },
  { id: "ctas", at: 1.9 },
  { id: "orbit", at: 2.2 },
] as const;

export type HeroStepId = (typeof HERO_STEPS)[number]["id"];

/** sessionStorage key: set once the intro has played in this browser session. */
export const INTRO_KEY = "kk-intro";

export function shouldPlayIntro({ reduced, played }: { reduced: boolean; played: boolean }): boolean {
  return !reduced && !played;
}

/**
 * Inline <head> script. Runs before first paint and marks <html data-intro="pending"> when the
 * intro should play, so CSS can hide the intro's elements without the React render ever differing.
 * Visitors without JS, or with reduced motion, never get the attribute and see the hero at rest.
 */
export function introBootScript(): string {
  return `try{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("${INTRO_KEY}")){document.documentElement.dataset.intro="pending"}}catch(e){}`;
}
