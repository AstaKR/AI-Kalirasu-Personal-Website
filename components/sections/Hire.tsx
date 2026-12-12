import { Download, Mail, MessageCircle } from "lucide-react";
import { Button, GlassTile, Section, SectionHeading } from "@/components/design";
import { AskButton } from "@/components/design/AskButton";
import { MagneticButton } from "@/components/design/MagneticButton";
import { Reveal } from "@/components/motion/Reveal";
import { emailLink, profile, whatsappLink } from "@/lib/profile";
import { socialLinks } from "@/lib/social";
import { SocialLinks } from "@/components/SocialLinks";

export const TAGLINE = "Beyond IT. Beyond Boundaries.";

export function Hire() {
  return (
    <Section id="hire">
      <SectionHeading
        eyebrow="Work with me"
        title={<>Three ways to work together</>}
        intro="Recruiters and clients: pick what fits. I usually reply the same day."
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {profile.hireOptions.map((h, i) => (
          <li key={h.title}>
            <Reveal delay={i * 0.12} className="h-full">
              <GlassTile className={`flex h-full flex-col rounded-2xl p-6 ${i === 0 ? "!border-cyan/50" : ""}`}>
                {i === 0 && (
                  <span className="mb-3 self-start rounded-full bg-cyan/15 px-3 py-1 text-xs font-semibold text-cyan">
                    For HR & recruiters
                  </span>
                )}
                <h3 className="font-display text-2xl font-bold text-snow">{h.title}</h3>
                <p className="mt-2 text-sm text-mist">{h.description}</p>
                <div className="mt-auto flex flex-col gap-2 pt-6">
                  <Button href={whatsappLink(h.message)} external size="lg">
                    {h.cta} on WhatsApp
                  </Button>
                  <Button href={emailLink(`${h.title} opportunity: from your website`, h.message)} variant="secondary">
                    Email instead
                  </Button>
                </div>
              </GlassTile>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Contact() {
  return (
    <footer id="contact" className="relative overflow-hidden pt-24 pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(124,58,237,0.22),transparent)]"
      />
      <div className="container-x relative text-center">
        <Reveal>
          <p className="eyebrow mb-4">{TAGLINE}</p>
          <h2 className="text-h2 text-snow">Let&apos;s build something reliable.</h2>
          <p className="mx-auto mt-4 max-w-xl text-mist">
            Hiring an IT Manager or planning an IT project? Message me directly, or ask my AI anything first.
          </p>
        </Reveal>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <MagneticButton href={whatsappLink("Hi Kalirasu, I saw your website.")} external size="lg" icon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}>
            WhatsApp me
          </MagneticButton>
          <Button href={emailLink("Hello from your website")} variant="secondary" size="lg" icon={<Mail className="h-5 w-5" aria-hidden="true" />}>
            {profile.contact.email}
          </Button>
          <Button href={profile.contact.resume} download variant="secondary" size="lg" icon={<Download className="h-5 w-5" aria-hidden="true" />}>
            Download resume
          </Button>
          <AskButton size="lg">Ask AI Kalirasu</AskButton>
        </div>
        <SocialLinks links={socialLinks()} className="mt-8" />
        <div className="mt-20 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-xs text-mist sm:flex-row sm:pr-44">
          <span>
            © 2026 {profile.name} · {profile.location}
          </span>
          <span className="font-semibold tracking-wide text-snow/80">{TAGLINE}</span>
          <span>
            <a href={`tel:+${profile.contact.whatsapp}`} className="inline-block py-3 hover:text-cyan">
              {profile.contact.phone}
            </a>{" "}
            ·{" "}
            <a href={profile.contact.website} target="_blank" rel="noopener noreferrer" className="inline-block py-3 hover:text-cyan">
              LevelUp Systems
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
