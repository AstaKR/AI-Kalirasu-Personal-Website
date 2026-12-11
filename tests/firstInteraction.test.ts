import { afterEach, describe, expect, it, vi } from "vitest";
import { onFirstInteraction } from "../components/three/firstInteraction";

const fakeWin = () => {
  const t = new EventTarget();
  return Object.assign(t, { setTimeout, clearTimeout }) as unknown as Window;
};
afterEach(() => vi.useRealTimers());

describe("onFirstInteraction", () => {
  it("starts on the first pointer move, once", () => {
    vi.useFakeTimers();
    const w = fakeWin();
    const start = vi.fn();
    onFirstInteraction(w, start, 4000);
    w.dispatchEvent(new Event("pointermove"));
    w.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(5000);
    expect(start).toHaveBeenCalledTimes(1);
  });
  it("starts on scroll, key press or touch too", () => {
    for (const type of ["scroll", "keydown", "touchstart"]) {
      const w = fakeWin();
      const start = vi.fn();
      onFirstInteraction(w, start, 4000);
      w.dispatchEvent(new Event(type));
      expect(start).toHaveBeenCalledTimes(1);
    }
  });
  it("starts after the delay if nobody touches anything", () => {
    vi.useFakeTimers();
    const start = vi.fn();
    onFirstInteraction(fakeWin(), start, 4000);
    vi.advanceTimersByTime(3999);
    expect(start).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(start).toHaveBeenCalledTimes(1);
  });
  it("cleanup cancels everything", () => {
    vi.useFakeTimers();
    const w = fakeWin();
    const start = vi.fn();
    const stop = onFirstInteraction(w, start, 4000);
    stop();
    w.dispatchEvent(new Event("pointermove"));
    vi.advanceTimersByTime(5000);
    expect(start).not.toHaveBeenCalled();
  });
});
