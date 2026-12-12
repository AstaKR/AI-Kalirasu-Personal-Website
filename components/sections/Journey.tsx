import { ArrowRight } from "lucide-react";
import { AskChip } from "@/components/design/AskChip";
import { profile } from "@/lib/profile";

export type JourneyStep = { title: string; where: string; period: string };

/** Real roles, oldest first, ending with the founder role (as in the career path design). */
export function journeySteps(): JourneyStep[] {
  const steps = [...profile.experience].reverse().map((e) => ({
    title: e.role.split(" – ")[0],
    where: e.company.split(" (")[0],
    period: e.period,
  }));
  const founder = steps.findIndex((s) => s.title === "Founder");
  if (founder >= 0) steps.push(...steps.splice(founder, 1));
  return steps;
}

// Node positions along the path on wide screens (% of the drawing), low on the left, rising right.
const POS = [
  { x: 8, y: 82 },
  { x: 29, y: 64 },
  { x: 50, y: 48 },
  { x: 71, y: 30 },
  { x: 92, y: 12 },
];

export default function Journey() {
  const steps = journeySteps();
  return (
    <div>
      <p className="eyebrow">My Journey</p>
      <h2 className="mt-2 font-display text-3xl font-bold leading-tight text-snow sm:text-4xl">
        A Decade of <span className="text-sunset">Technology Leadership</span>
      </h2>
      <p className="mt-3 max-w-md text-sm text-mist">From hands-on IT operations to building scalable technology products.</p>

      <div className="relative mt-6 lg:h-[340px]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 hidden h-full w-full lg:block">
          <defs>
            <linearGradient id="journey-path" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#A78BFA" />
              <stop offset="0.5" stopColor="#FF6FA8" />
              <stop offset="1" stopColor="#FFA24D" />
            </linearGradient>
          </defs>
          <path
            d={`M0 96 ${POS.map((p, i) => `${i === 0 ? "Q4 90" : `T`} ${p.x} ${p.y}`).join(" ")}`}
            fill="none"
            stroke="url(#journey-path)"
            strokeWidth="0.9"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 3, filter: "drop-shadow(0 0 6px rgba(255,138,92,0.8))" }}
          />
        </svg>

        <ol className="relative grid gap-3 border-l-2 border-cyan/30 pl-5 lg:block lg:h-full lg:border-0 lg:pl-0">
          {steps.map((s, i) => {
            const p = POS[Math.min(i, POS.length - 1)];
            const last = i === steps.length - 1;
            return (
              <li
                key={s.title}
                className="relative lg:absolute lg:left-[var(--x)] lg:top-[var(--y)] lg:w-36 lg:-translate-x-1/2 lg:-translate-y-3 lg:text-center"
                style={{ ["--x" as string]: `${p.x}%`, ["--y" as string]: `${p.y}%` }}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[27px] top-1.5 block h-3 w-3 rounded-full lg:static lg:mx-auto lg:mb-1 lg:h-4 lg:w-4 ${last ? "bg-cyan shadow-[0_0_14px_#FF9A4D]" : "bg-pink shadow-[0_0_10px_#FF6FA8]"}`}
                />
                <span className={`block font-display text-sm font-semibold ${last ? "text-cyan" : "text-snow"}`}>{s.title}</span>
                <span className="block text-xs text-mist">{s.where}</span>
                <AskChip
                  question={`What did Kalirasu do as ${s.title} at ${s.where}?`}
                  label={`Ask the AI about his role as ${s.title} at ${s.where}`}
                  className="-ml-3 !min-h-8 lg:ml-0"
                />
              </li>
            );
          })}
        </ol>
      </div>

      <a href="#experience" className="btn btn-sunset btn-md mt-6 !rounded-full">
        View Full Journey <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );
}
