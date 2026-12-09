import { Activity, Download, MessageCircle, Rocket } from "lucide-react";
import { Button } from "@/components/design";
import { AskButton } from "@/components/design/AskButton";
import { MagneticButton } from "@/components/design/MagneticButton";
import { profile } from "@/lib/profile";
import HeroInteractions from "./hero/HeroInteractions";
import HeroIntro from "./hero/HeroIntro";
import HeroParticles from "./hero/HeroParticles";
import HeroPlate from "./hero/HeroPlate";

const INTRO_LINE =
  "Leading IT operations, infrastructure, security and digital systems across multi-location healthcare and retail environments.";

/** Splits a word into letter spans for the staggered reveal; screen readers get the word once. */
function Letters({ text, className }: { text: string; className?: string }) {
  return (
    <span aria-hidden="true" className={className}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="hero-letter inline-block">
          {ch}
        </span>
      ))}
    </span>
  );
}

/**
 * Cinematic hero. Everything is in the server HTML at rest; the intro (HeroIntro) only plays when
 * the inline head script marked <html data-intro="pending">.
 */
export default function Hero() {
  return (
    <section id="top" className="relative isolate flex min-h-svh items-center overflow-hidden pt-[72px]">
      <div data-hero-step="particles" data-parallax="3" aria-hidden="true" className="pointer-events-none absolute -inset-8">
        <div className="starfield absolute inset-0 opacity-70" />
        <HeroParticles />
      </div>
      <div
        data-hero-step="illuminate"
        data-parallax="2"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 bg-[radial-gradient(900px_600px_at_32%_45%,rgba(21,101,255,0.30),transparent_65%),radial-gradient(700px_500px_at_85%_30%,rgba(25,182,255,0.12),transparent_60%)]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1500px] items-center gap-10 px-5 pb-16 pt-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-12 lg:px-6 lg:pb-20 xl:pl-24">
        <HeroPlate />

        <div className="text-center lg:text-left">
          <h1 data-hero-step="name" className="font-display text-[clamp(2.75rem,3.6vw+1rem,4.75rem)] font-extrabold leading-none tracking-tight text-snow">
            <span className="sr-only">{profile.name}</span>
            <Letters text="Kalirasu" />{" "}
            <Letters text="K" className="text-cyan text-glow" />
          </h1>

          <p data-hero-step="copy" className="mt-5 font-display text-[clamp(1.25rem,1.1vw+0.9rem,1.75rem)] font-bold leading-tight tracking-wide text-snow">
            {profile.heroHeadline}
          </p>
          <p data-hero-step="copy" className="eyebrow mt-4 !tracking-[0.12em] leading-relaxed">
            {profile.heroSubtitle}
          </p>
          <p data-hero-step="copy" className="mx-auto mt-5 max-w-[34rem] text-base leading-relaxed text-snow/80 lg:mx-0 lg:border-l-4 lg:border-cyan/60 lg:pl-5">
            {INTRO_LINE}
          </p>

          <div data-hero-step="ctas" className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <MagneticButton href="#about" size="lg" icon={<Rocket className="h-5 w-5" aria-hidden="true" />}>
              Explore My World
            </MagneticButton>
            <AskButton size="lg" icon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}>
              Ask AI Kalirasu
            </AskButton>
            <Button href={profile.contact.resume} download variant="ghost" size="lg" icon={<Download className="h-5 w-5" aria-hidden="true" />}>
              Download Resume
            </Button>
          </div>

          <p data-hero-step="copy" className="mt-6 inline-flex items-center gap-2 text-sm text-mist">
            <Activity className="h-4 w-4 text-ok" aria-hidden="true" />
            Open to full-time, part-time and freelance work
          </p>
        </div>
      </div>

      <div data-hero-step="veil" aria-hidden="true" className="hero-veil pointer-events-none absolute inset-0 z-20 bg-bg" />
      <HeroIntro />
      <HeroInteractions />
    </section>
  );
}
