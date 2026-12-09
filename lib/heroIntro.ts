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

/** The CSS failsafe (globals.css, hero-failsafe) reveals everything at this time after navigation. */
export const FAILSAFE_MS = 4000;
/** The whole intro lasts 2.6 s; keep a little margin before the failsafe. */
const INTRO_MS = 2600;
const MARGIN_MS = 300;

/**
 * Decides at hydration time whether the intro can still play before the CSS failsafe would
 * reveal the hero. If not (slow device, background tab), the hero is shown at rest instead of
 * being hidden again and replayed.
 */
export function introAction(nowMs: number): "play" | "finish" {
  return nowMs + INTRO_MS + MARGIN_MS <= FAILSAFE_MS ? "play" : "finish";
}
