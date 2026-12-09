"use client";

import { Icon } from "@/components/icons";
import { Reveal, SectionHeading, TiltCard } from "@/components/ui";
import { profile, whatsappLink, type Card } from "@/lib/profile";

function CardGrid({ items, action }: { items: Card[]; action?: (c: Card) => React.ReactNode }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c, i) => (
        <Reveal key={c.title} delay={(i % 3) * 0.1}>
          <TiltCard className="h-full">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan/25 bg-blue/15 text-cyan shadow-[0_0_20px_-6px_#19B6FF]">
              <Icon name={c.icon} className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">{c.title}</h3>
            <p className="mt-2 text-sm text-snow/75">{c.description}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {c.tags.map((t) => (
                <span key={t} className="rounded-md border border-cyan/20 px-2 py-0.5 text-xs text-snow/80">
                  {t}
                </span>
              ))}
            </div>
            {action?.(c)}
          </TiltCard>
        </Reveal>
      ))}
    </div>
  );
}


export function Services() {
  return (
    <section id="services" className="relative py-24">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-5 xl:pl-24">
        <SectionHeading
          eyebrow="For clients and freelance work"
          title={<>Need IT done right the first time?</>}
          subtitle="Hospitals, clinics, retail chains and offices: I take projects end to end, from planning to handover."
        />
        <CardGrid
          items={profile.services}
          action={(c) => (
            <a
              href={whatsappLink(`Hi Kalirasu, I saw your website. I need help with: ${c.title}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan hover:text-snow"
            >
              Start a project →
            </a>
          )}
        />
      </div>
    </section>
  );
}
