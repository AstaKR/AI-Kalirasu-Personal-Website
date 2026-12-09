"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Reveals text word by word. Screen readers get the full sentence once. */
export function RevealText({ text, as = "p", className }: { text: string; as?: "h1" | "h2" | "p"; className?: string }) {
  const reduce = useReducedMotion();
  const Tag = as;
  if (reduce) return <Tag className={className}>{text}</Tag>;
  const words = text.split(" ");
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        transition={{ staggerChildren: 0.05 }}
      >
        {words.map((w, i) => (
          <motion.span
            key={i}
            className="inline-block"
            variants={{ hidden: { opacity: 0, y: "0.4em" }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        ))}
      </motion.span>
    </Tag>
  );
}
