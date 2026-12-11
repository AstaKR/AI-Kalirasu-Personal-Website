"use client";

import Image from "next/image";
import { Check, ExternalLink } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AskButton } from "@/components/design/AskButton";
import { afterLoadIdle } from "@/components/motion/engine/idle";
import { layoutSettled } from "@/components/motion/engine/scroll";
import { workHeading, type Project } from "@/lib/projects";
import { scrollToProject, SELECT_EVENT } from "./select";

const PREFIX = "#projects-";

export function ProjectSwitcher({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const indexOf = useCallback((id: string) => projects.findIndex((p) => p.id === id), [projects]);

  useEffect(() => {
    let cancelIdle: (() => void) | undefined;
    const fromHash = (scroll: boolean) => {
      if (!location.hash.startsWith(PREFIX)) return;
      const id = location.hash.slice(PREFIX.length);
      const i = indexOf(id);
      if (i < 0) return;
      setActive(i);
      // The browser's own jump found a hidden panel; land on it once the pinned scene above has settled.
      if (scroll)
        cancelIdle = afterLoadIdle(async () => {
          await layoutSettled(); // the pinned scene above may still be inserting its spacer
          scrollToProject(id);
        });
    };
    fromHash(true);
    const onHash = () => fromHash(false);
    const onSelect = (e: Event) => {
      const i = indexOf((e as CustomEvent<{ id: string }>).detail?.id ?? "");
      if (i >= 0) setActive(i);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener(SELECT_EVENT, onSelect);
    return () => {
      cancelIdle?.();
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener(SELECT_EVENT, onSelect);
    };
  }, [indexOf]);

  const onKey = (e: KeyboardEvent) => {
    const n = projects.length;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (active + 1) % n
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (active - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="project-switcher">
      <div data-project-tabs role="tablist" aria-label="Projects" aria-orientation="vertical" className="project-tabs" onKeyDown={onKey}>
        {projects.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${p.id}`}
            aria-controls={`projects-${p.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="project-tab glass glass-tile"
          >
            <span className="font-semibold text-snow">{p.name}</span>
            <span className="text-xs text-mist">{p.status ?? p.kind}</span>
          </button>
        ))}
      </div>
      <div className="min-w-0">
        {projects.map((p, i) => (
          <article
            key={p.id}
            id={`projects-${p.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${p.id}`}
            data-project-panel
            hidden={i !== active}
            tabIndex={0}
            className="project-panel glass rounded-3xl p-6 sm:p-8"
          >
            <p className="text-sm text-mist">
              {p.context}
              {p.status && (
                <span className={`ml-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.status === "Live" ? "bg-ok/15 text-ok" : "bg-amber-400/10 text-amber-300"}`}>
                  {p.status}
                </span>
              )}
            </p>
            <h3 className="mt-3 font-display text-3xl font-bold text-cyan text-glow">{p.name}</h3>
            <p className="mt-3 text-base text-snow/85 sm:text-lg">{p.intro}</p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <Block title="Scope" items={p.scope} />
              {p.challenge && (
                <div>
                  <h4 className="project-h4">Challenge</h4>
                  <p className="mt-2 text-sm text-snow/80">{p.challenge}</p>
                </div>
              )}
              <Block title={workHeading(p)} items={p.work} wide={p.kind === "Infrastructure"} />
            </div>

            {p.stack.length > 0 && (
              <div className="mt-6">
                <h4 className="project-h4">Stack</h4>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-md border border-cyan/20 px-2 py-0.5 text-xs text-snow/80">{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {p.outcomes && p.outcomes.length > 0 && (
              <div className="mt-6">
                <h4 className="project-h4">Outcomes</h4>
                <ul className="mt-2 space-y-2">
                  {p.outcomes.map((o) => (
                    <li key={o} className="flex gap-2 text-sm text-snow">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" aria-hidden="true" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {p.screenshot && (
              <Image
                src={p.screenshot.src}
                alt={p.screenshot.alt}
                width={p.screenshot.width}
                height={p.screenshot.height}
                loading="lazy"
                className="mt-6 h-auto w-full rounded-2xl border border-cyan/15"
              />
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <AskButton question={`Tell me about Kalirasu's ${p.name} work.`}>Ask the AI about this project</AskButton>
              {p.link && (
                <a
                  href={p.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-cyan hover:text-snow"
                >
                  {p.link.label} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function Block({ title, items, wide }: { title: string; items: string[]; wide?: boolean }) {
  return (
    <div className={wide ? "md:col-span-2" : undefined}>
      <h4 className="project-h4">{title}</h4>
      <ul className="mt-2 space-y-1.5 text-sm text-snow/80">
        {items.map((t) => (
          <li key={t} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
