const EVENTS = ["pointermove", "scroll", "keydown", "touchstart", "wheel"] as const;

/**
 * Calls `start` once: on the visitor's first pointer move, scroll, key press or touch, or after
 * `delayMs` if nothing happens. Lets decorative 3D wait until someone is actually there.
 * Returns a cleanup that cancels it.
 */
export function onFirstInteraction(win: Window, start: () => void, delayMs: number): () => void {
  let done = false;
  const fire = () => {
    if (done) return;
    done = true;
    stop();
    start();
  };
  const timer = win.setTimeout(fire, delayMs);
  EVENTS.forEach((e) => win.addEventListener(e, fire, { passive: true }));
  function stop() {
    win.clearTimeout(timer);
    EVENTS.forEach((e) => win.removeEventListener(e, fire));
  }
  return () => {
    done = true;
    stop();
  };
}
