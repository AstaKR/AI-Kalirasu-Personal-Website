"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Download, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/design";
import { AskIcon, navItems, openChat, useActiveSection } from "@/components/nav";
import { profile } from "@/lib/profile";

const ids = navItems.map((n) => n.id);
const TAGLINE = "Beyond IT. Beyond Boundaries.";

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
        scrolled ? "bg-bg/90 md:pointer-fine:bg-bg/75 md:pointer-fine:backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <motion.div style={{ scaleX: progress }} className="absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-cyan via-blue to-cyan" />
      <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1500px] items-center gap-4 px-4 lg:px-6">
        {/* No aria-label: the accessible name must contain the visible text (WCAG 2.5.3). */}
        <a href="#top" className="relative shrink-0 py-2 pr-10">
          <span className="block font-display text-2xl font-bold leading-none text-snow">
            Kalirasu <span className="text-cyan text-glow">K</span>
          </span>
          <span className="mt-1 block text-xs text-mist">IT Manager | Healthcare IT</span>
          <span className="sr-only">, back to top</span>
          <svg aria-hidden="true" className="pointer-events-none absolute -bottom-3 left-0 hidden h-6 w-[calc(100%+40px)] sm:block" viewBox="0 0 300 24" preserveAspectRatio="none">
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
                  className={`flex min-h-11 items-center gap-2 rounded-xl border px-4 text-[15px] transition-colors duration-200 ${
                    isActive
                      ? "border-cyan/60 bg-blue/15 text-snow shadow-[0_0_20px_-6px_#19B6FF]"
                      : "border-transparent text-snow/80 hover:text-cyan"
                  }`}
                >
                  <Ic className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
                  {label}
                </a>
              </li>
            );
          })}
        </ul>

        <Button
          onClick={() => openChat()}
          icon={<AskIcon className="h-5 w-5" aria-hidden="true" />}
          className="ml-auto hidden sm:inline-flex lg:ml-0"
        >
          Ask AI Kalirasu
        </Button>

        <MobileMenu open={open} setOpen={setOpen} />
      </nav>
    </header>
  );
}

function MobileMenu({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const reduce = useReducedMotion();
  const toggle = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // Focus into the sheet on open, back to the toggle on close; Esc closes; Tab stays inside; page doesn't scroll.
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) toggle.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const el = sheet.current;
    const focusables = () => Array.from(el?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    // The sheet is hidden at lg and up; if the window widens (tablet rotation), close it so the page unlocks.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onWide = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWide);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, setOpen]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={toggle}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="ml-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-cyan/30 text-snow sm:ml-0 lg:hidden"
        onClick={() => setOpen(true)}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {typeof document !== "undefined" && createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            ref={sheet}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[70] flex flex-col bg-bg px-6 pb-8 pt-4 lg:hidden"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.2 } }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_400px_at_80%_0%,rgba(21,101,255,0.25),transparent_70%)]" />
            <div className="relative flex h-14 items-center justify-between">
              <span className="font-display text-xl font-bold text-snow">
                Kalirasu <span className="text-cyan">K</span>
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={close}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-cyan/30 text-snow"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <ul className="relative mt-8 flex flex-col gap-1">
              {navItems.map(({ id, label, icon: Ic }, i) => (
                <motion.li
                  key={id}
                  initial={reduce ? false : { opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i + 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <a
                    href={`#${id}`}
                    onClick={close}
                    className="flex min-h-14 items-center gap-4 rounded-2xl px-3 font-display text-2xl font-semibold text-snow hover:bg-white/5 hover:text-cyan"
                  >
                    <Ic className="h-6 w-6 text-cyan" strokeWidth={1.6} aria-hidden="true" />
                    {label}
                  </a>
                </motion.li>
              ))}
            </ul>

            <div className="relative mt-auto">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  size="lg"
                  onClick={() => {
                    close();
                    openChat();
                  }}
                  icon={<AskIcon className="h-5 w-5" aria-hidden="true" />}
                >
                  Ask AI
                </Button>
                <Button href={profile.contact.resume} download variant="secondary" size="lg" icon={<Download className="h-5 w-5" aria-hidden="true" />}>
                  Resume
                </Button>
              </div>
              <p className="eyebrow mt-6 text-center">{TAGLINE}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
