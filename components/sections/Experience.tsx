import { GlassPanel, Section, SectionHeading } from "@/components/design";
import { Reveal } from "@/components/motion/Reveal";
import { PinnedScene } from "@/components/motion/engine/PinnedScene";
import { profile } from "@/lib/profile";
import TimelineProgress from "./TimelineProgress";

export default function Experience() {
  return (
    <Section id="experience">
      <SectionHeading
        eyebrow="Career journey"
        title={<>From 100 lab PCs to 14 hospitals</>}
        intro="10+ years of keeping critical systems running for education, retail and healthcare."
      />
      <div className="mx-auto max-w-5xl">
        <PinnedScene steps={profile.experience.length} labels={profile.experience.map((e) => e.period)}>
        <TimelineProgress>
          <ol className="space-y-12">
            {profile.experience.map((e, i) => {
              const left = i % 2 === 0;
              return (
                <li key={e.company} className={`relative pl-12 md:w-1/2 md:pl-0 ${left ? "md:pr-12" : "md:ml-auto md:pl-12"}`}>
                  <span
                    aria-hidden="true"
                    className={`absolute left-4 top-6 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_20px_#19B6FF] ${left ? "md:left-full" : "md:left-0"}`}
                  />
                  <Reveal>
                    <GlassPanel as="article" className="rounded-2xl p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan">{e.period}</span>
                        {i === 0 && <span className="rounded-full bg-ok/10 px-3 py-1 text-xs font-semibold text-ok">Current</span>}
                      </div>
                      <h3 className="mt-3 text-h3 text-snow">{e.role}</h3>
                      <p className="text-sm text-cyan">
                        {e.company} · {e.location}
                      </p>
                      <ul className="mt-4 space-y-2 text-sm text-snow/80">
                        {e.highlights.map((h) => (
                          <li key={h} className="flex gap-2">
                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </GlassPanel>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </TimelineProgress>
        </PinnedScene>
      </div>
    </Section>
  );
}
