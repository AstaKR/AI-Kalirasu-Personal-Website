"use client";

import { useRef, type CSSProperties } from "react";
import { wordDelays } from "@/lib/motion";
import { useRevealOnce } from "./useRevealOnce";

/**
 * Reveals a plain-text heading word by word. The text is rendered once (no hidden copy), so
 * crawlers, copy-paste and screen readers read it normally. The hidden state is CSS-only.
 */
export function RevealWords({ text, as = "h2", className }: { text: string; as?: "h2" | "p"; className?: string }) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  useRevealOnce(ref);
  const Tag = as;
  const words = text.split(/\s+/).filter(Boolean);
  const delays = wordDelays(words.length);
  return (
    <Tag ref={ref} data-reveal-words="" className={className}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="rw" style={{ "--d": `${delays[i]}s` } as CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
