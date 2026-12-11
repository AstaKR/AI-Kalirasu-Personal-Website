/** Pure motion decisions, shared by the scroll engine and its tests. */

/** The active step (0..count-1) for a 0–1 scroll progress. */
export function sceneIndex(progress: number, count: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}

/** Pinned scroll distance: 0.9 of a viewport for every step after the first. */
export function pinLength(count: number, viewportH: number): number {
  return (count - 1) * 0.9 * viewportH;
}

export type PinEnv = { reducedMotion: boolean; finePointer: boolean; saveData: boolean };

/** Pinned scenes only on large, mouse-driven screens with motion on and Data Saver off. */
export function canPin(env: PinEnv, width: number, height: number): boolean {
  return !env.reducedMotion && env.finePointer && !env.saveData && width >= 1024 && height >= 720;
}

/** Navbar clearance (88 px) plus breathing room (48 px) must fit with the tallest card. */
export function fitsPin(tallestCardPx: number, viewportH: number): boolean {
  return tallestCardPx + 88 + 48 <= viewportH;
}

/** Per-word reveal delays in seconds, compressed so a long heading never takes over `max`. */
export function wordDelays(count: number, step = 0.06, max = 0.8): number[] {
  const last = (count - 1) * step;
  const k = last > max ? max / last : 1;
  return Array.from({ length: count }, (_, i) => Math.round(i * step * k * 1000) / 1000);
}

/** Counted lock: onLock on the first lock, onUnlock only after the matching last unlock. */
export function createLockCounter(onLock: () => void, onUnlock: () => void) {
  let n = 0;
  return {
    lock() {
      if (n++ === 0) onLock();
    },
    unlock() {
      if (n === 0) return;
      if (--n === 0) onUnlock();
    },
    count: () => n,
  };
}

/** Brings a held lock in line with whether it should be held. Returns the new held state. */
export function syncLock(shouldHold: boolean, held: boolean, lock: () => void, unlock: () => void): boolean {
  if (shouldHold && !held) lock();
  if (!shouldHold && held) unlock();
  return shouldHold;
}

/**
 * Lets layout-changing work (the pinned scene inserting its spacer) hold back things that
 * scroll to a measured position (a deep link), so they measure the final layout.
 */
export function createLayoutGate() {
  let n = 0;
  let waiters: (() => void)[] = [];
  const flush = () => {
    if (n > 0) return;
    const w = waiters;
    waiters = [];
    w.forEach((f) => f());
  };
  return {
    hold() {
      n++;
      let released = false;
      return () => {
        if (released) return;
        released = true;
        n--;
        flush();
      };
    },
    settled(): Promise<void> {
      return new Promise((resolve) => {
        waiters.push(resolve);
        flush();
      });
    },
  };
}
