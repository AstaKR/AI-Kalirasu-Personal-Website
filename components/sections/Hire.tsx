"use client";

import { Reveal, SectionHeading, TiltCard } from "@/components/ui";
import { openChat } from "@/components/nav";
import { emailLink, profile, whatsappLink } from "@/lib/profile";

export function Hire() {
  return (
    <section id="hire" className="relative py-24">
      <div className="mx-auto max-w-7xl px-5 xl:pl-24">
        <SectionHeading
          eyebrow="Work with me"
          title={<>Three ways to work together</>}
          subtitle="Recruiters and clients: pick what fits. I usually reply the same day."
        />
        <div className="grid gap-5 md:grid-cols-3">
          {profile.hireOptions.map((h, i) => (
            <Reveal key={h.title} delay={i * 0.12}>
              <TiltCard className={`h-full ${i === 0 ? "!border-cyan/50" : ""}`}>
                {i === 0 && (
                  <span className="mb-3 inline-block rounded-full bg-cyan/15 px-3 py-1 text-xs font-semibold text-cyan">
                    For HR & recruiters
                  </span>
                )}
                <h3 className="font-display text-2xl font-bold text-snow">{h.title}</h3>
                <p className="mt-2 min-h-12 text-sm text-mist">{h.description}</p>
                <div className="mt-6 flex flex-col gap-2">
                  <a
                    href={whatsappLink(h.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary flex min-h-12 items-center justify-center rounded-xl px-5 text-center font-semibold transition hover:scale-[1.02]"
                  >
                    {h.cta} on WhatsApp
                  </a>
                  <a
                    href={emailLink(`${h.title} opportunity: from your website`, h.message)}
                    className="btn btn-secondary flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-snow hover:text-cyan"
                  >
                    Email instead
                  </a>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <footer id="contact" className="relative overflow-hidden pt-24 pb-10">
      <div className="absolute left-1/2 top-0 h-[400px] w-[800px] -translate-x-1/2 rounded-full bg-blue/15 blur-3xl" />
      <div className="relative mx-auto max-w-5xl px-5 text-center">
        <Reveal>
          <h2 className="font-display text-4xl font-bold leading-tight text-snow sm:text-6xl">
            Let&apos;s build something reliable.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-mist">
            Hiring an IT Manager or planning an IT project? Message me directly, or ask my AI anything first.
          </p>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={whatsappLink("Hi Kalirasu, I saw your website.")} target="_blank" rel="noopener noreferrer" className="btn btn-primary inline-flex min-h-12 items-center rounded-xl px-6 font-semibold">
              WhatsApp me
            </a>
            <a href={emailLink("Hello from your website")} className="btn btn-secondary inline-flex min-h-12 items-center rounded-xl px-6 font-semibold">
              {profile.contact.email}
            </a>
            <a href={profile.contact.resume} download className="btn btn-secondary inline-flex min-h-12 items-center rounded-xl px-6 font-semibold">
              Download resume
            </a>
            <button onClick={() => openChat()} className="btn btn-secondary inline-flex min-h-12 cursor-pointer items-center rounded-xl px-6 font-semibold">
              Ask AI Kalirasu
            </button>
          </div>
        </Reveal>
        <div className="mt-20 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-xs text-mist sm:flex-row">
          <span>© 2026 {profile.name} · {profile.location}</span>
          <span>
            {profile.contact.phone} ·{" "}
            <a href={profile.contact.website} target="_blank" rel="noopener noreferrer" className="hover:text-cyan">
              LevelUp Systems
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
