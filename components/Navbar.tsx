"use client";

import { lockScroll, unlockScroll } from "@/components/motion/engine/scroll";
import { ArrowUpRight, Download, Menu, X } from "lucide-react";
import LogoMark from "@/components/brand/LogoMark";
import { useCallback, useEffect, useRef, useState } from "react";
import { useScrollFrame } from "@/components/motion/useScrollFrame";
import { pageProgress } from "@/lib/scrollMath";
import { createPortal } from "react-dom";
import { Button } from "@/components/design";
import { AskIcon, navItems, openChat, useActiveSection } from "@/components/nav";
import { profile } from "@/lib/profile";

const ids = navItems.map((n) => n.id);
const TAGLINE = "Beyond IT. Beyond Boundaries.";

export default function Navbar() {
  const bar = useRef<HTMLDivElement>(null);
  const updateBar = useCallback(() => {
    const d = document.documentElement;
    if (bar.current) bar.current.style.transform = `scaleX(${pageProgress(window.scrollY, d.scrollHeight, window.innerHeight)})`;
  }, []);
  useScrollFrame(updateBar);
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
      <div ref={bar} style={{ transform: "scaleX(0)" }} className="absolute bottom-0 left-0 h-px w-full origin-left transition-transform duration-150 ease-out bg-gradient-to-r from-cyan via-blue to-cyan" />
      <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1500px] items-center gap-4 px-4 lg:px-6">
        {/* No aria-label: the accessible name must contain the visible text (WCAG 2.5.3). */}
        <a href="#top" className="flex shrink-0 items-center gap-2.5 py-2">
          <LogoMark className="h-10 w-10" />
          <span>
            <span className="block font-display text-xl font-bold leading-none tracking-wide text-snow">
              AI KALIRASU
            </span>
            <span className="mt-1 block text-xs text-mist">IT Leader · Tech Architect · Founder</span>
          </span>
          <span className="sr-only">, back to top</span>
        </a>

        <ul className="mx-auto hidden items-center gap-0.5 xl:flex">
          {navItems.map(({ id, label }) => {
            const isActive = active === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`flex min-h-11 items-center rounded-full border px-4 text-[15px] transition-colors duration-200 ${
                    isActive
                      ? "border-cyan/70 bg-cyan/10 text-snow shadow-[0_0_20px_-6px_#FF9A4D]"
                      : "border-transparent text-snow/80 hover:text-cyan"
                  }`}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>

        <Button
          href="#contact"
          iconRight={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
          className="ml-auto hidden !rounded-full sm:inline-flex xl:ml-0"
        >
          Let’s Connect
        </Button>

        <MobileMenu open={open} setOpen={setOpen} />
      </nav>
    </header>
  );
}

function MobileMenu({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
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
    lockScroll();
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
    // The sheet is hidden at xl (1280px) and up; if the window widens (tablet rotation), close it so the page unlocks.
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onWide = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWide);
      unlockScroll();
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
        className="ml-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-cyan/30 text-snow sm:ml-0 xl:hidden"
        onClick={() => setOpen(true)}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {typeof document !== "undefined" && createPortal(
        open && (
          <div
            ref={sheet}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="anim-fade-in fixed inset-0 z-[70] flex flex-col bg-bg px-6 pb-8 pt-4 xl:hidden"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_400px_at_80%_0%,rgba(124,58,237,0.25),transparent_70%)]" />
            <div className="relative flex h-14 items-center justify-between">
              <span className="flex items-center gap-2 font-display text-xl font-bold text-snow">
                <LogoMark className="h-8 w-8" />
                AI KALIRASU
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
                <li key={id} className="anim-slide-in" style={{ animationDelay: `${0.04 * i + 0.05}s` }}>
                  <a
                    href={`#${id}`}
                    onClick={close}
                    className="flex min-h-14 items-center gap-4 rounded-2xl px-3 font-display text-2xl font-semibold text-snow hover:bg-white/5 hover:text-cyan"
                  >
                    <Ic className="h-6 w-6 text-cyan" strokeWidth={1.6} aria-hidden="true" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="relative mt-auto">
              <Button href="#contact" variant="sunset" size="lg" onClick={close} className="mb-3 w-full !rounded-full">
                Let’s Connect
              </Button>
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
          </div>
        ),
        document.body,
      )}
    </>
  );
}
