import { Building2, CalendarDays, Layers, ShoppingCart } from "lucide-react";
import { GlassPanel } from "@/components/design";
import { profile } from "@/lib/profile";
import Counter from "./Counter";

/** The bar under the hero. The uptime figure stays in the AI's facts and the OTTO case study. */
const items = [
  { icon: CalendarDays, value: profile.stats[0].value, suffix: profile.stats[0].suffix, label: "Years Experience" },
  { icon: Building2, value: profile.stats[1].value, suffix: profile.stats[1].suffix, label: "Hospital Branches" },
  { icon: ShoppingCart, value: profile.stats[2].value, suffix: profile.stats[2].suffix, label: "Retail Outlets" },
  { icon: Layers, value: profile.products.length, suffix: "", label: "Software Products" },
];

export default function Stats() {
  return (
    <section id="stats" aria-label="Key numbers" className="relative z-10 -mt-10">
      <div className="container-x">
        <GlassPanel className="grid grid-cols-2 rounded-3xl lg:grid-cols-4">
          {items.map(({ icon: Ic, value, suffix, label }, i) => (
            <div
              key={label}
              className={`flex items-center justify-center gap-4 px-4 py-5 sm:py-6 ${i % 2 === 1 ? "border-l border-cyan/15" : ""} ${i > 1 ? "border-t border-cyan/15 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:border-cyan/15" : ""}`}
            >
              <Ic className="h-10 w-10 shrink-0 text-cyan sm:h-11 sm:w-11" strokeWidth={1.4} aria-hidden="true" />
              <div>
                <div className="font-display text-3xl font-bold leading-none text-snow tabular-nums sm:text-4xl">
                  <Counter value={value} suffix={suffix} />
                </div>
                <div className="mt-1 text-sm text-snow/80 sm:text-base">{label}</div>
              </div>
            </div>
          ))}
        </GlassPanel>
      </div>
    </section>
  );
}
