"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import type { PointerEvent } from "react";
import { useMotionPrefs } from "@/components/motion/useMotionPrefs";
import { Button, type ButtonProps } from "./Button";

const MAX = 8;

/** Button that leans up to 8px toward the mouse. Plain Button on touch or reduced motion. */
export function MagneticButton(props: ButtonProps) {
  const { rich } = useMotionPrefs();
  const x = useSpring(useMotionValue(0), { stiffness: 250, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 250, damping: 18 });

  if (!rich) return <Button {...props} />;

  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(((e.clientX - r.left) / r.width - 0.5) * 2 * MAX);
    y.set(((e.clientY - r.top) / r.height - 0.5) * 2 * MAX);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <motion.span className="inline-flex" style={{ x, y }} onPointerMove={onMove} onPointerLeave={reset}>
      <Button {...props} />
    </motion.span>
  );
}
