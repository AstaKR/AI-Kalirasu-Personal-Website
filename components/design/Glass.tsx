import type { ReactNode } from "react";

type GlassProps = {
  as?: "div" | "section" | "article" | "li";
  className?: string;
  children: ReactNode;
};

/** Glass surface. Blur is added by CSS on desktop only (see globals.css). */
export function GlassPanel({ as: Tag = "div", className = "", children }: GlassProps) {
  return <Tag className={`glass ${className}`.trim()}>{children}</Tag>;
}

/** Glass card that lifts and glows on hover. */
export function GlassTile({ as: Tag = "div", className = "", children }: GlassProps) {
  return <Tag className={`glass glass-tile ${className}`.trim()}>{children}</Tag>;
}
