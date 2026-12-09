import { describe, expect, it, vi } from "vitest";
import { canPin, createLockCounter, fitsPin, pinLength, sceneIndex, wordDelays } from "@/lib/motion";

describe("sceneIndex", () => {
  it("maps 0–1 progress to a clamped step", () => {
    expect(sceneIndex(0, 5)).toBe(0);
    expect(sceneIndex(0.19, 5)).toBe(0);
    expect(sceneIndex(0.2, 5)).toBe(1);
    expect(sceneIndex(0.99, 5)).toBe(4);
    expect(sceneIndex(1, 5)).toBe(4);
    expect(sceneIndex(-1, 5)).toBe(0);
    expect(sceneIndex(NaN, 5)).toBe(0);
  });
});

describe("pinLength", () => {
  it("is 0.9 viewport per extra step", () => expect(pinLength(5, 800)).toBe(2880));
});

describe("canPin", () => {
  const ok = { reducedMotion: false, finePointer: true, saveData: false };
  it("allows only a large, mouse-driven, motion-on, data-normal screen", () => {
    expect(canPin(ok, 1280, 800)).toBe(true);
    expect(canPin({ ...ok, reducedMotion: true }, 1280, 800)).toBe(false);
    expect(canPin({ ...ok, finePointer: false }, 1280, 800)).toBe(false);
    expect(canPin({ ...ok, saveData: true }, 1280, 800)).toBe(false);
    expect(canPin(ok, 1023, 800)).toBe(false);
    expect(canPin(ok, 1280, 719)).toBe(false);
  });
});

describe("fitsPin", () => {
  it("needs the tallest card plus header room to fit", () => {
    expect(fitsPin(560, 700)).toBe(true);
    expect(fitsPin(600, 700)).toBe(false);
  });
});

describe("wordDelays", () => {
  it("staggers and caps long headings", () => {
    expect(wordDelays(3)).toEqual([0, 0.06, 0.12]);
    const long = wordDelays(40);
    expect(long.at(-1)!).toBeLessThanOrEqual(0.8);
    expect(long.every((d, i) => i === 0 || d > long[i - 1])).toBe(true);
  });
});

describe("createLockCounter", () => {
  it("locks on the first lock and unlocks only after the last unlock", () => {
    const on = vi.fn();
    const off = vi.fn();
    const c = createLockCounter(on, off);
    c.lock();
    c.lock();
    expect(on).toHaveBeenCalledTimes(1);
    c.unlock();
    expect(off).not.toHaveBeenCalled();
    expect(c.count()).toBe(1);
    c.unlock();
    expect(off).toHaveBeenCalledTimes(1);
    c.unlock();
    expect(off).toHaveBeenCalledTimes(1);
    expect(c.count()).toBe(0);
  });
});

describe("syncLock", () => {
  it("takes the lock when it should hold, releases it when it should not, and never double-locks", async () => {
    const { syncLock } = await import("@/lib/motion");
    const lock = vi.fn();
    const unlock = vi.fn();
    let held = syncLock(true, false, lock, unlock);
    expect(held).toBe(true);
    held = syncLock(true, held, lock, unlock);
    expect(lock).toHaveBeenCalledTimes(1);
    held = syncLock(false, held, lock, unlock);
    expect(held).toBe(false);
    expect(unlock).toHaveBeenCalledTimes(1);
    held = syncLock(false, held, lock, unlock);
    expect(unlock).toHaveBeenCalledTimes(1);
  });
});
