"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { CalendarDays, Hospital, ShieldCheck, Store } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/profile";

const icons = [CalendarDays, Hospital, Store, ShieldCheck];
const labels = ["Years in IT", "Hospital branches", "Retail stores", "Availability"];

/**
 * Shows the real value in the server HTML (for crawlers, link previews, screen readers
 * and no-JS visitors), then counts up from 0 once the bar scrolls into view.
 */
function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(value);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, value, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value, reduce]);
  return (
    <span ref={ref}>
      <span aria-hidden="true">
        {n}
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
}

export default function Stats() {
  return (
    <section id="stats" aria-label="Key numbers" className="relative z-10 mx-auto max-w-[1500px] px-5 lg:px-6 xl:pl-24">
      <div className="glass grid grid-cols-2 rounded-3xl lg:grid-cols-4">
        {profile.stats.map((s, i) => {
          const Ic = icons[i];
          return (
            <div
              key={s.label}
              className={`flex items-center justify-center gap-4 px-4 py-5 sm:py-6 ${i % 2 === 1 ? "border-l border-cyan/15" : ""} ${i > 1 ? "border-t border-cyan/15 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:border-cyan/15" : ""}`}
            >
              <Ic className="h-10 w-10 shrink-0 text-cyan drop-shadow-[0_0_10px_rgba(25,182,255,0.6)] sm:h-12 sm:w-12" strokeWidth={1.4} aria-hidden="true" />
              <div>
                <div className="font-display text-3xl font-bold leading-none text-snow sm:text-4xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </div>
                <div className="mt-1 text-sm text-snow/80 sm:text-base">{labels[i]}</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
