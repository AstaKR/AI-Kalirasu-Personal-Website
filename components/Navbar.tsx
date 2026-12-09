"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { Download, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AskIcon, navItems, openChat, useActiveSection } from "@/components/nav";
import { profile } from "@/lib/profile";

const ids = navItems.map((n) => n.id);

export default function Navbar() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "bg-[#050B18]/80 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <motion.div style={{ scaleX: progress }} className="absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-cyan via-blue to-cyan" />
      <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1500px] items-center gap-4 px-4 lg:px-6">
        {/* Logo block with angled glowing edge */}
        {/* No aria-label: the accessible name must contain the visible text (WCAG 2.5.3). */}
        <a href="#top" className="relative shrink-0 py-2 pr-10">
          <span className="block font-display text-2xl font-bold leading-none text-snow">
            Kalirasu <span className="text-cyan text-glow">K</span>
          </span>
          <span className="mt-1 block text-xs text-mist">IT Manager | Healthcare IT</span>
          <span className="sr-only">, back to top</span>
          <svg aria-hidden="true" className="pointer-events-none absolute -bottom-3 left-0 hidden sm:block h-6 w-[calc(100%+40px)]" viewBox="0 0 300 24" preserveAspectRatio="none">
            <path d="M0 22 H250 L298 1" fill="none" stroke="#19B6FF" strokeWidth="1.5" opacity="0.8" />
          </svg>
        </a>

        <ul className="mx-auto hidden items-center gap-1 lg:flex">
          {navItems.map(({ id, label, icon: Ic }) => {
            const isActive = active === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-xl px-4 text-[15px] transition-colors duration-200 ${
                    isActive
                      ? "border border-cyan/60 bg-blue/15 text-snow shadow-[0_0_20px_-6px_#19B6FF]"
                      : "border border-transparent text-snow/80 hover:text-cyan"
                  }`}
                >
                  <Ic className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
                  {label}
                </a>
              </li>
            );
          })}
        </ul>

        <button
          onClick={() => openChat()}
          className="btn btn-primary ml-auto hidden min-h-12 cursor-pointer items-center gap-2.5 rounded-2xl px-5 font-display text-[15px] font-semibold sm:flex lg:ml-0"
        >
          <AskIcon className="h-5 w-5" aria-hidden="true" />
          Ask AI Kalirasu
        </button>

        <button
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="ml-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-cyan/30 text-snow sm:ml-0 lg:hidden"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="glass mx-4 mb-3 rounded-2xl p-2 lg:hidden">
          {navItems.map(({ id, label, icon: Ic }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-snow/90 hover:bg-white/5 hover:text-cyan"
            >
              <Ic className="h-5 w-5" aria-hidden="true" /> {label}
            </a>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button onClick={() => { setOpen(false); openChat(); }} className="btn btn-primary min-h-11 cursor-pointer rounded-xl font-semibold">
              Ask AI
            </button>
            <a href={profile.contact.resume} download className="btn btn-secondary flex min-h-11 items-center justify-center gap-2 rounded-xl font-semibold">
              <Download className="h-4 w-4" aria-hidden="true" /> Resume
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
