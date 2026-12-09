"use client";

import { Reveal, SectionHeading, TiltCard } from "@/components/ui";
import { profile } from "@/lib/profile";

export default function Products() {
  return (
    <section id="products" className="relative py-24">
      <div className="mx-auto max-w-7xl px-5 xl:pl-24">
        <SectionHeading
          eyebrow="Founder of LevelUp Systems"
          title={<>I don&apos;t just run software. I build it.</>}
          subtitle="Products from my company, LevelUp Systems, built from real problems I've solved in the field."
        />
        <div className="grid gap-5 md:grid-cols-3">
          {profile.products.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.12}>
              <TiltCard className="h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-mist">{p.category}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.status === "Live" ? "bg-emerald-400/15 text-emerald-300" : "bg-amber-400/10 text-amber-300"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-3xl font-bold text-cyan text-glow">{p.name}</h3>
                <p className="mt-3 text-sm text-snow/80">{p.description}</p>
                {p.link && (
                  <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm font-semibold text-cyan hover:text-snow">
                    View product →
                  </a>
                )}
              </TiltCard>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <p className="mt-10 text-center text-sm text-mist">
            More at{" "}
            <a href={profile.contact.website} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">
              levelupsystems.in
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
