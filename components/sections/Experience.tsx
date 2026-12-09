"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { Reveal, SectionHeading } from "@/components/ui";
import { profile } from "@/lib/profile";

export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 25 });

  return (
    <section id="experience" className="relative py-24">
      <div className="mx-auto max-w-5xl px-5 xl:pl-24">
        <SectionHeading
          eyebrow="Career journey"
          title={<>From 100 lab PCs to 14 hospitals</>}
          subtitle="10+ years of keeping critical systems running for education, retail and healthcare."
        />
        <div ref={ref} className="relative">
          <div className="absolute left-4 top-0 h-full w-px bg-white/10 md:left-1/2" />
          <motion.div
            style={{ scaleY }}
            className="absolute left-4 top-0 h-full w-px origin-top bg-gradient-to-b from-cyan via-blue to-cyan md:left-1/2"
          />
          <div className="space-y-12">
            {profile.experience.map((e, i) => {
              const left = i % 2 === 0;
              return (
                <div key={e.company} className={`relative pl-12 md:w-1/2 md:pl-0 ${left ? "md:pr-12" : "md:ml-auto md:pl-12"}`}>
                  <span
                    className={`absolute left-4 top-6 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_20px_#19B6FF] ${left ? "md:left-full" : "md:left-0"}`}
                  />
                  <Reveal y={50}>
                    <div className="glass rounded-2xl p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan">{e.period}</span>
                        {i === 0 && <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">Current</span>}
                      </div>
                      <h3 className="mt-3 font-display text-xl font-bold text-white">{e.role}</h3>
                      <p className="text-sm text-cyan/80">
                        {e.company} · {e.location}
                      </p>
                      <ul className="mt-4 space-y-2 text-sm text-snow/80">
                        {e.highlights.map((h) => (
                          <li key={h} className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
