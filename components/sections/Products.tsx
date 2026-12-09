import { GlassTile, Section, SectionHeading } from "@/components/design";
import { Reveal } from "@/components/motion/Reveal";
import { profile } from "@/lib/profile";

export default function Products() {
  return (
    <Section id="products">
      <SectionHeading
        eyebrow="Founder of LevelUp Systems"
        title={<>I don&apos;t just run software. I build it.</>}
        intro="Products from my company, LevelUp Systems, built from real problems I've solved in the field."
      />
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
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex min-h-11 items-center pt-4 text-sm font-semibold text-cyan hover:text-snow"
                  >
                    View product <span aria-hidden="true">&nbsp;→</span>
                    <span className="sr-only">: {p.name}</span>
                  </a>
                )}
              </GlassTile>
            </Reveal>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-center text-sm text-mist">
        More at{" "}
        <a href={profile.contact.website} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">
          levelupsystems.in
        </a>
      </p>
    </Section>
  );
}
