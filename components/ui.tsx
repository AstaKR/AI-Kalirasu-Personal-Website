"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({ children, delay = 0, y = 30, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: ReactNode; subtitle?: string }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-3xl text-center">
      <p className="mb-3 text-sm font-semibold text-cyan">{eyebrow}</p>
      <h2 className="font-display text-3xl font-bold leading-tight text-snow sm:text-5xl">{title}</h2>
      {subtitle && <p className="mx-auto mt-4 max-w-2xl text-base text-mist sm:text-lg">{subtitle}</p>}
    </Reveal>
  );
}

export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`glass group relative overflow-hidden rounded-2xl p-6 transition-[border-color,box-shadow] duration-300 hover:border-cyan/50 hover:shadow-[0_0_40px_-12px_#19B6FF] ${className}`}>
      <div className="relative">{children}</div>
    </div>
  );
}
