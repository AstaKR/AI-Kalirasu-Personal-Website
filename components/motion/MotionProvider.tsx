"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Lets framer honour prefers-reduced-motion itself (transforms jump to their end state),
 * so components never branch on the preference during render, which would make the
 * server HTML and the hydration render disagree.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
