import Image from "next/image";
import { Clock, GraduationCap, Languages, MapPin } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { profile } from "@/lib/profile";

const factIcons = { pin: MapPin, languages: Languages, education: GraduationCap, clock: Clock } as const;

export default function About() {
  return (
    <section id="about" className="section-y relative">
      <div className="container-x grid items-start gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Reveal>
            <p className="eyebrow mb-4">About me</p>
            <h2 className="text-h2 text-snow">{profile.aboutHeading}</h2>
          </Reveal>
          <div className="mt-6 max-w-[62ch] space-y-4 text-base leading-relaxed text-snow/80 sm:text-lg">
            {profile.about.map((para, i) => (
              <Reveal key={i} delay={0.08 * (i + 1)}>
                <p>{para}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal delay={0.2}>
          <div className="glass divide-y divide-cyan/10 rounded-3xl">
            <div className="flex items-center gap-4 p-5">
              <Image
                src={profile.photo}
                alt={profile.name}
                width={64}
                height={64}
                className="h-16 w-16 rounded-full border-2 border-cyan/60 object-cover shadow-[0_0_20px_-4px_#FF9A4D]"
              />
              <div>
                <p className="font-display text-lg font-semibold text-snow">{profile.name}</p>
                <p className="text-sm text-cyan">{profile.role}, {profile.location.split(",")[0]}</p>
              </div>
            </div>
            {/* Each row holds only a dt/dd pair (valid <dl> markup); the icon lives inside the dt. */}
            <dl className="divide-y divide-cyan/10">
              {profile.aboutFacts.map(({ icon, label, value }) => {
                const Ic = factIcons[icon];
                return (
                <div key={label} className="relative p-5 pl-15">
                  <dt className="text-sm text-mist">
                    <Ic className="absolute left-5 top-5.5 h-6 w-6 text-cyan" strokeWidth={1.6} aria-hidden="true" />
                    {label}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-snow">{value}</dd>
                </div>
                );
              })}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
