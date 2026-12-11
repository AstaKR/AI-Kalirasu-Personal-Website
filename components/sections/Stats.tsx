import { CalendarDays, Hospital, ShieldCheck, Store } from "lucide-react";
import { GlassPanel } from "@/components/design";
import { profile } from "@/lib/profile";
import Counter from "./Counter";

const icons = [CalendarDays, Hospital, Store, ShieldCheck];
const labels = ["Years in IT", "Hospital branches", "Retail stores", "Retail uptime (OTTO)"];

export default function Stats() {
  return (
    <section id="stats" aria-label="Key numbers" className="relative z-10">
      <div className="container-x">
        <GlassPanel className="grid grid-cols-2 rounded-3xl lg:grid-cols-4">
          {profile.stats.map((s, i) => {
            const Ic = icons[i];
            return (
              <div
                key={s.label}
                className={`flex items-center justify-center gap-4 px-4 py-5 sm:py-6 ${i % 2 === 1 ? "border-l border-cyan/15" : ""} ${i > 1 ? "border-t border-cyan/15 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:border-cyan/15" : ""}`}
              >
                <Ic className="h-10 w-10 shrink-0 text-cyan drop-shadow-[0_0_10px_rgba(25,182,255,0.6)] sm:h-12 sm:w-12" strokeWidth={1.4} aria-hidden="true" />
                <div>
                  <div className="font-display text-3xl font-bold leading-none text-snow sm:text-4xl">
                    <Counter value={s.value} suffix={s.suffix} />
                  </div>
                  <div className="mt-1 text-sm text-snow/80 sm:text-base">{labels[i]}</div>
                </div>
              </div>
            );
          })}
        </GlassPanel>
      </div>
    </section>
  );
}
