"use client";

import gsap from "gsap";
import type Lenis from "lenis";
import { createLayoutGate, createLockCounter } from "@/lib/motion";

let lenis: Lenis | null = null;
let stPromise: Promise<typeof import("gsap/ScrollTrigger").ScrollTrigger> | null = null;
let wiredTo: Lenis | null = null;

export const getLenis = () => lenis;
export function setLenis(l: Lenis | null) {
  lenis = l;
  wireLenis();
}

let prevOverflow = "";
const counter = createLockCounter(
  () => {
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
  },
  () => {
    document.body.style.overflow = prevOverflow;
    lenis?.start();
  },
);

/** Stops page scrolling (Lenis and native). Counted: every lock needs one unlock. */
export const lockScroll = () => counter.lock();
export const unlockScroll = () => counter.unlock();

function wireLenis() {
  if (!lenis || wiredTo === lenis || !stPromise) return;
  const l = lenis;
  wiredTo = l;
  stPromise.then((ST) => l.on("scroll", ST.update));
}

/** Loads and registers ScrollTrigger once, kept in step with Lenis. Callers gate by device first. */
export function loadScrollTrigger() {
  if (!stPromise) {
    stPromise = import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
      gsap.registerPlugin(ScrollTrigger);
      return ScrollTrigger;
    });
    stPromise.catch(() => (stPromise = null));
    wireLenis();
  }
  return stPromise.catch(() => null);
}

const layoutGate = createLayoutGate();
/** Hold while changing page layout; call the returned function when done. */
export const holdLayout = () => layoutGate.hold();
/** Resolves once no layout change is in progress. */
export const layoutSettled = () => layoutGate.settled();
