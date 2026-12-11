"use client";

/** Runs cb once the page has loaded and the browser is idle. Returns a cancel function. */
export function afterLoadIdle(cb: () => void): () => void {
  let handle = 0;
  let cancelled = false;
  const hasIdle = typeof window.requestIdleCallback === "function";
  const start = () => {
    if (cancelled) return;
    handle = hasIdle ? window.requestIdleCallback(cb, { timeout: 3000 }) : window.setTimeout(cb, 500);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", start);
    if (!handle) return;
    if (hasIdle) window.cancelIdleCallback(handle);
    else window.clearTimeout(handle);
  };
}

/** Data Saver flag, where the browser exposes it. */
export function saveDataOn(): boolean {
  return (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
}
