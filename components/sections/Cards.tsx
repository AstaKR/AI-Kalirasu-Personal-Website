import { Icon } from "@/components/icons";
import { GlassTile, Section, SectionHeading } from "@/components/design";
import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { profile, whatsappLink } from "@/lib/profile";
import { serviceSlug } from "@/lib/seo";

export function Services() {
  return (
    <Section id="services">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/40 to-transparent" />
      <SectionHeading
        eyebrow="For clients and freelance work"
        title={<>Need IT done right the first time?</>}
        intro="Hospitals, clinics, retail chains and offices: I take projects end to end, from planning to handover."
      />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {profile.services.map((c, i) => (
          <li key={c.title}>
            <Reveal delay={(i % 3) * 0.1} className="h-full">
              <GlassTile className="service-panel flex h-full flex-col rounded-2xl p-6">
                <div className="service-orb mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan/25 bg-blue/15 text-cyan shadow-[0_0_20px_-6px_#FF9A4D]">
                  <Icon name={c.icon} className="h-6 w-6" />
                </div>
                <h3 className="text-h3 text-snow">{c.title}</h3>
                <p className="mt-2 text-sm text-snow/75">{c.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {c.tags.map((t) => (
                    <span key={t} className="rounded-md border border-cyan/20 px-2 py-0.5 text-xs text-snow/80">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 pt-4">
                <Link
                  href={`/services/${serviceSlug(c.title)}`}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-snow/85 hover:text-cyan"
                >
                  Learn more<span className="sr-only">: {c.title}</span>
                </Link>
                <a
                  href={whatsappLink(`Hi Kalirasu, I saw your website. I need help with: ${c.title}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-cyan hover:text-snow"
                >
                  Start a project <span aria-hidden="true">→</span>
                  <span className="sr-only">: {c.title}</span>
                </a>
                </div>
              </GlassTile>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
