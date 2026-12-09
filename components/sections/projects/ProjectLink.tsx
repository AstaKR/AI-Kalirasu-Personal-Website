"use client";

import type { ReactNode } from "react";
import { showProject } from "./select";

/** A real anchor (works without JS); with JS it selects the project in the switcher too. */
export function ProjectLink({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`#projects-${id}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation(); // Lenis' own anchor handler would scroll a second time
        showProject(id);
        history.replaceState(null, "", `#projects-${id}`);
      }}
    >
      {children}
    </a>
  );
}
