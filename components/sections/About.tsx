"use client";

import Image from "next/image";
import { Clock, GraduationCap, Languages, MapPin } from "lucide-react";
import { Reveal } from "@/components/ui";
import { profile } from "@/lib/profile";

const facts = [
  { icon: MapPin, label: "Based in", value: "Chennai, Tamil Nadu" },
  { icon: Languages, label: "Languages", value: "Tamil and English" },
  { icon: GraduationCap, label: "Education", value: "Diploma in Computer Engg.; B.Sc. CS (pursuing)" },
  { icon: Clock, label: "Availability", value: "Full-time, part-time or freelance" },
];

export default function About() {
  return (
    <section id="about" className="relative py-24">
      <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 xl:pl-24 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Reveal>
            <p className="mb-3 text-sm font-semibold text-cyan">About me</p>
            <h2 className="font-display text-3xl font-bold leading-tight text-snow sm:text-5xl">
              I keep every branch online, so the people inside can focus on patients and customers.
            </h2>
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
                className="h-16 w-16 rounded-full border-2 border-cyan/60 object-cover shadow-[0_0_20px_-4px_#19B6FF]"
              />
              <div>
                <p className="font-display text-lg font-semibold text-snow">{profile.name}</p>
                <p className="text-sm text-cyan">{profile.role}, {profile.location.split(",")[0]}</p>
              </div>
            </div>
            {/* Each row holds only a dt/dd pair (valid <dl> markup); the icon lives inside the dt. */}
            <dl className="divide-y divide-cyan/10">
              {facts.map(({ icon: Ic, label, value }) => (
                <div key={label} className="relative p-5 pl-15">
                  <dt className="text-sm text-mist">
                    <Ic className="absolute left-5 top-5.5 h-6 w-6 text-cyan" strokeWidth={1.6} aria-hidden="true" />
                    {label}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-snow">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
