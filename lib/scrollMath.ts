// Small pure helpers for scroll-linked and count-up effects.

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** How far down the whole page the visitor is, 0 → 1. */
export function pageProgress(scrollY: number, scrollHeight: number, viewport: number): number {
  const max = scrollHeight - viewport;
  return max > 0 ? clamp01(scrollY / max) : 0;
}

/**
 * Progress through a section: 0 when its top reaches 75% down the screen,
 * 1 when its bottom reaches 60% down the screen.
 */
export function sectionProgress(top: number, height: number, viewport: number): number {
  const start = 0.75 * viewport;
  const travel = height + (0.75 - 0.6) * viewport;
  return travel > 0 ? clamp01((start - top) / travel) : 0;
}

export const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
