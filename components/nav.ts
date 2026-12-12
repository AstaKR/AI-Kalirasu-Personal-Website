"use client";

import {
  Bot, BriefcaseBusiness, FolderKanban, Home, Layers, Package, User, type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

export type NavItem = { id: string; label: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { id: "top", label: "Home", icon: Home },
  { id: "about", label: "About", icon: User },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "products", label: "Products", icon: Package },
  { id: "services", label: "Services", icon: Layers },
  { id: "ai-kalirasu", label: "AI Kalirasu", icon: Bot },
];

export const AskIcon = Bot;

/** Opens the AI chat; optionally sends a question straight away. */
export const openChat = (question?: string) =>
  window.dispatchEvent(new CustomEvent("open-chat", { detail: { question } }));

/** Returns the id of the section currently in the middle of the viewport. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}
