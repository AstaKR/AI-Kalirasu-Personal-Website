import { GlassTile, Section, SectionHeading } from "@/components/design";
import { Reveal } from "@/components/motion/Reveal";
import { profile } from "@/lib/profile";
import { ProjectLink } from "./projects/ProjectLink";

export default function Products() {
  return (
    <Section id="products">
      <SectionHeading
        eyebrow="Founder of LevelUp Systems"
        title={<>I don&apos;t just run software. I build it.</>}
        intro="Products from my company, LevelUp Systems, built from real problems I've solved in the field."
      />
      <Reveal>
        <div className="glass mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-xl font-bold text-snow">LevelUp Systems</p>
            <p className="text-sm text-mist">A software and IT services company for healthcare, retail and SMB clients.</p>
          </div>
          <a href={profile.contact.website} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan hover:text-snow">
            levelupsystems.in <span aria-hidden="true">&nbsp;↗</span>
          </a>
        </div>
      </Reveal>
      <ul className="grid gap-5 md:grid-cols-3">
        {profile.products.map((p, i) => (
          <li key={p.name}>
            <Reveal delay={i * 0.12} className="h-full">
              <GlassTile as="article" className="flex h-full flex-col rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-mist">{p.category}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.status === "Live" ? "bg-ok/15 text-ok" : "bg-amber-400/10 text-amber-300"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-3xl font-bold text-cyan text-glow">{p.name}</h3>
                <p className="mt-3 text-sm text-snow/80">{p.description}</p>
                <div className="mt-auto flex flex-wrap gap-x-5 pt-4">
                <ProjectLink id={p.id} className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan hover:text-snow">
                  See the project <span aria-hidden="true">&nbsp;→</span>
                  <span className="sr-only">: {p.name}</span>
                </ProjectLink>
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan hover:text-snow"
                  >
                    View product <span aria-hidden="true">&nbsp;→</span>
                    <span className="sr-only">: {p.name}</span>
                  </a>
                )}
                </div>
              </GlassTile>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
