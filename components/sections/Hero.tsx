import { Activity, ArrowUpRight, Download, MessageCircle, Rocket } from "lucide-react";
import { Button } from "@/components/design";
import { AskButton } from "@/components/design/AskButton";
import { MagneticButton } from "@/components/design/MagneticButton";
import { profile } from "@/lib/profile";
import HeroInteractions from "./hero/HeroInteractions";
import HeroIntro from "./hero/HeroIntro";
import HeroParticles from "./hero/HeroParticles";
import HeroPlate from "./hero/HeroPlate";
import Mountains from "./hero/Mountains";

export const HERO_TITLE = ["I Build Technology", "That Keeps"] as const;
export const HERO_ACCENT = "Businesses Moving.";
const FOCUS = ["IT Leadership", "Healthcare Technology", "Enterprise Infrastructure", "AI & Software"];
const INTRO_LINE = "I lead technology operations and build practical digital solutions for healthcare, retail and growing businesses.";

/** Word spans for the staggered reveal (the h1 reads as one sentence). */
function Words({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="hero-letter inline-block">
          {w}&nbsp;
        </span>
      ))}
    </span>
  );
}

/**
 * Sunset hero. Everything is in the server HTML at rest; the intro (HeroIntro) only plays when
 * the inline head script marked <html data-intro="pending">.
 */
export default function Hero() {
  return (
    <section id="top" className="relative isolate flex min-h-svh items-center overflow-hidden pt-[72px]">
      <div data-hero-step="particles" data-parallax="3" aria-hidden="true" className="pointer-events-none absolute -inset-8">
        <div className="starfield absolute inset-0 opacity-60" />
        <HeroParticles />
      </div>
      <div
        data-hero-step="illuminate"
        data-parallax="2"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 bg-[radial-gradient(900px_520px_at_62%_70%,rgba(255,138,76,0.28),transparent_65%),radial-gradient(700px_500px_at_85%_20%,rgba(124,58,237,0.30),transparent_60%),radial-gradient(600px_400px_at_10%_20%,rgba(255,111,168,0.12),transparent_60%)]"
      />
      <Mountains className="opacity-90" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1500px] items-center gap-10 px-5 pb-20 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:px-6 lg:pb-28 xl:pl-24">
        <div className="text-center lg:text-left">
          <p data-hero-step="copy" className="eyebrow">
            {profile.name} · {profile.role} &amp; Founder
          </p>
          <h1 data-hero-step="name" className="mt-4 font-display text-[clamp(2.5rem,2.6vw+1.25rem,4.25rem)] font-extrabold leading-[1.05] tracking-tight text-snow text-balance">
            <Words text={HERO_TITLE[0]} /> <Words text={HERO_TITLE[1]} />{" "}
            <Words text={HERO_ACCENT} className="text-sunset" />
          </h1>

          <p data-hero-step="copy" className="mt-5 text-lg leading-relaxed text-snow/90">
            {FOCUS.map((f, i) => (
              <span key={f}>
                <span className="whitespace-nowrap">
                  {f}
                  {i < FOCUS.length - 1 && <span className="mx-2 text-cyan/70" aria-hidden="true">|</span>}
                </span>
                {i < FOCUS.length - 1 && " "}
              </span>
            ))}
          </p>
          <p data-hero-step="copy" className="mx-auto mt-4 max-w-[34rem] text-base leading-relaxed text-mist lg:mx-0">
            {INTRO_LINE}
          </p>

          <div data-hero-step="ctas" className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <MagneticButton href="#projects" variant="sunset" size="lg" icon={<Rocket className="h-5 w-5" aria-hidden="true" />} iconRight={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}>
              Explore My Work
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

        <HeroPlate />
      </div>

      <div data-hero-step="veil" aria-hidden="true" className="hero-veil pointer-events-none absolute inset-0 z-20 bg-bg" />
      <HeroIntro />
      <HeroInteractions />
    </section>
  );
}
