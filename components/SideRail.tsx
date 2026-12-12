"use client";

import { BarChart3, Code2, Download, Rocket } from "lucide-react";
import { navItems, useActiveSection } from "@/components/nav";
import { profile } from "@/lib/profile";

const items = [
  navItems[0],
  navItems[1],
  navItems[2],
  navItems[4],
  { id: "projects", label: "Projects", icon: Code2 },
  { id: "products", label: "LevelUp", icon: Rocket },
  { id: "stats", label: "Impact", icon: BarChart3 },
  navItems[5],
];
const ids = items.map((i) => i.id);

export default function SideRail() {
  const active = useActiveSection(ids);
  return (
    <nav
      aria-label="Section shortcuts"
      className="glass fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-[28px] px-2 py-4 xl:flex"
    >
      {items.map(({ id, label, icon: Ic }) => {
        const isActive = active === id;
        return (
          <a
            key={id + label}
            href={`#${id}`}
            aria-label={label}
            title={label}
            className={`group relative flex h-12 w-12 items-center justify-center rounded-2xl transition-colors duration-200 ${
              isActive ? "text-cyan" : "text-snow/70 hover:text-cyan"
            }`}
          >
            {isActive && <span className="absolute inset-1 rounded-xl bg-cyan/10 shadow-[0_0_18px_-4px_#FF9A4D]" />}
            <Ic className="relative h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
            <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-navy px-2.5 py-1 text-xs text-snow opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {label}
            </span>
          </a>
        );
      })}
      <span className="my-1 h-px w-8 bg-cyan/20" />
      <a href={profile.contact.resume} download aria-label="Download resume" title="Download resume" className="flex h-12 w-12 items-center justify-center rounded-2xl text-snow/70 hover:text-cyan">
        <Download className="h-5 w-5" aria-hidden="true" />
      </a>
    </nav>
  );
}
