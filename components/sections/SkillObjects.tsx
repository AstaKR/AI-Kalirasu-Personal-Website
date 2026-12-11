"use client";

import { useState, type PointerEvent } from "react";
import { Icon } from "@/components/icons";
import { AskButton } from "@/components/design/AskButton";
import { useMotionPrefs } from "@/components/motion/useMotionPrefs";
import type { Card } from "@/lib/profile";

const MAX_TILT = 6;

/** The six skills as pressable objects; the chosen one's details show below the grid. */
export function SkillObjects({ items }: { items: Card[] }) {
  const [active, setActive] = useState(0);
  const { rich } = useMotionPrefs();

  const tilt = (e: PointerEvent<HTMLButtonElement>) => {
    if (!rich || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${(x * 2 * MAX_TILT).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--rx", `${(-y * 2 * MAX_TILT).toFixed(2)}deg`);
  };
  const untilt = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.removeProperty("--rx");
    e.currentTarget.style.removeProperty("--ry");
  };

  return (
    <>
      <div className="@container flex-1">
      <div className="grid grid-cols-2 gap-3 @[22rem]:grid-cols-3">
        {items.map((e, i) => (
          <button
            key={e.title}
            type="button"
            aria-pressed={i === active}
            aria-controls="skill-detail"
            data-tilt
            onClick={() => setActive(i)}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            className="skill-object glass glass-tile flex min-h-[104px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center"
          >
            <span className="skill-orb" aria-hidden="true">
              <Icon name={e.icon} className="h-7 w-7 text-cyan" />
            </span>
            <span className="text-sm font-semibold leading-tight text-snow">{e.title}</span>
          </button>
        ))}
      </div>
      </div>
      <div id="skill-detail" aria-live="polite" className="mt-4">
        {items.map((e, i) => (
          <div key={e.title} data-skill-detail hidden={i !== active} className="skill-detail rounded-2xl border border-cyan/15 p-4">
            <p className="font-semibold text-snow">{e.title}</p>
            <p className="mt-1 text-sm text-snow/80">{e.description}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {e.tags.map((t) => (
                <li key={t} className="rounded-md border border-cyan/20 px-2 py-0.5 text-xs text-snow/80">{t}</li>
              ))}
            </ul>
            <AskButton className="mt-3" question={`What experience does Kalirasu have in ${e.title}?`}>
              Ask the AI about this
            </AskButton>
          </div>
        ))}
      </div>
    </>
  );
}
