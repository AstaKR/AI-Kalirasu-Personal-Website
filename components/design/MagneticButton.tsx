"use client";

import { useRef, type PointerEvent } from "react";
import { useMotionPrefs } from "@/components/motion/useMotionPrefs";
import { Button, type ButtonProps } from "./Button";

const MAX = 8;

/**
 * Button that leans up to 8px toward the mouse. The wrapper is always rendered so server and
 * client markup match; on touch or reduced motion it simply has no pointer handlers.
 */
export function MagneticButton(props: ButtonProps) {
  const { rich } = useMotionPrefs();
  const wrap = useRef<HTMLSpanElement>(null);
  const move = (x: number, y: number) => {
    if (wrap.current) wrap.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    move(((e.clientX - r.left) / r.width - 0.5) * 2 * MAX, ((e.clientY - r.top) / r.height - 0.5) * 2 * MAX);
  };
  return (
    <span
      ref={wrap}
      className="inline-flex transition-transform duration-200 ease-out"
      onPointerMove={rich ? onMove : undefined}
      onPointerLeave={rich ? () => move(0, 0) : undefined}
    >
      <Button {...props} />
    </span>
  );
}
