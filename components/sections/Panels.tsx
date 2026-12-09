"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HardDrive, Monitor, Network, SendHorizontal, Sparkles } from "lucide-react";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { openChat } from "@/components/nav";
import { Scene } from "@/components/three/Lazy3D";
import { profile } from "@/lib/profile";

const ease = [0.22, 1, 0.36, 1] as const;

function PanelTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-3 font-display text-xl font-semibold text-ice sm:text-2xl">
        <span className="h-6 w-1 rounded-full bg-cyan shadow-[0_0_10px_#22e1ff]" aria-hidden="true" />
        {children}
      </h2>
      {right}
    </div>
  );
}

function CoreExpertise() {
  return (
    <div className="holo flex h-full flex-col rounded-3xl p-5 sm:p-6">
      <PanelTitle>Core expertise</PanelTitle>
      <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
        {profile.expertise.map((e) => (
          <button
            key={e.title}
            onClick={() => openChat(`What experience does Kalirasu have in ${e.title}?`)}
            title={`Ask the AI about ${e.title}`}
            className="holo-tile flex min-h-[104px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center"
          >
            <Icon name={e.icon} className="h-8 w-8 text-cyan" />
            <span className="text-sm font-semibold leading-tight text-ice">{e.title}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-mist">Tap a skill to ask the AI about it.</p>
    </div>
  );
}

const chips = ["Why hire Kalirasu?", "Hospital IT experience", "Can he set up NAS backup?"];

function AskPanel() {
  const [q, setQ] = useState("");
  return (
    <div className="relative flex h-full flex-col items-center rounded-3xl px-4 pt-2 pb-5 text-center">
      <div aria-hidden="true" className="absolute left-1/2 top-[38%] h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/30 blur-3xl" />
      <div className="relative h-[230px] w-full max-w-[320px]" aria-hidden="true">
        <Scene
          kind="robot"
          fallback={
            <div className="flex h-full items-center justify-center">
              <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-ice to-signal/60 shadow-[0_0_60px_#22e1ff]">
                <Sparkles className="h-12 w-12 text-panel" />
              </div>
            </div>
          }
        />
      </div>
      <h2 className="relative font-display text-2xl font-bold text-ice text-glow sm:text-3xl">Ask AI Kalirasu</h2>
      <p className="relative mt-2 max-w-sm text-sm text-ice/80">
        Get instant answers about my experience, projects, expertise and how I can help you.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          openChat(q.trim() || undefined);
          setQ("");
        }}
        className="relative mt-4 flex w-full max-w-md items-center gap-2 rounded-full border border-cyan/60 bg-ink/70 py-1.5 pl-4 pr-1.5 shadow-[0_0_30px_-8px_#22e1ff] focus-within:border-cyan"
      >
        <Sparkles className="h-5 w-5 shrink-0 text-cyan" aria-hidden="true" />
        <label htmlFor="ask-inline" className="sr-only">Ask the AI a question about Kalirasu</label>
        <input
          id="ask-inline"
          value={q}
          onChange={(e) => setQ(e.target.value.slice(0, 1000))}
          placeholder="Ask me anything…"
          className="min-h-10 flex-1 bg-transparent text-sm text-ice placeholder:text-mist focus:outline-none"
        />
        <button type="submit" aria-label="Send question" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-cyan hover:bg-cyan/10">
          <SendHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
      <div className="relative mt-3 flex flex-wrap justify-center gap-2">
        {chips.map((c) => (
          <button key={c} onClick={() => openChat(c)} className="min-h-9 cursor-pointer rounded-full border border-cyan/25 px-3 text-xs text-ice/85 hover:border-cyan/60 hover:text-cyan">
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

const status = [
  { icon: Monitor, label: "Systems online", value: "99%+", note: "uptime standard" },
  { icon: HardDrive, label: "Data backup", value: "Protected", note: "Synology NAS" },
  { icon: Network, label: "Branch connectivity", value: "14 / 14", note: "Sophos VPN" },
];

function OpsView() {
  return (
    <div className="holo flex h-full flex-col rounded-3xl p-5 sm:p-6">
      <PanelTitle
        right={
          <span className="inline-flex items-center gap-2 text-xs text-ice/80">
            <span className="h-2 w-2 rounded-full bg-ok shadow-[0_0_8px_#34d399]" aria-hidden="true" />
            Network I manage
          </span>
        }
      >
        Operations view
      </PanelTitle>
      <div className="relative h-[190px] overflow-hidden rounded-2xl border border-cyan/10 bg-ink/50" aria-hidden="true">
        <Scene kind="globe" fallback={<div className="h-full bg-[radial-gradient(circle,rgba(34,225,255,0.25),transparent_65%)]" />} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {status.map(({ icon: Ic, label, value, note }) => (
          <div key={label} className="holo-tile rounded-2xl p-3">
            <div className="flex items-start gap-2">
              <Ic className="mt-0.5 h-5 w-5 shrink-0 text-cyan" strokeWidth={1.6} aria-hidden="true" />
              <span className="text-xs leading-tight text-ice/85">{label}</span>
            </div>
            <div className="mt-2 font-display text-lg font-bold text-ok">{value}</div>
            <div className="text-[11px] text-mist">{note}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Panels() {
  const reduce = useReducedMotion();
  return (
    <section aria-label="Expertise, AI assistant and operations" className="relative mx-auto mt-8 max-w-[1500px] px-5 pb-10 lg:px-6 xl:pl-24">
      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr_1fr]">
        {[<CoreExpertise key="a" />, <AskPanel key="b" />, <OpsView key="c" />].map((panel, i) => (
          <motion.div
            key={i}
            initial={reduce ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, delay: i * 0.12, ease }}
            className={i === 1 ? "order-first lg:order-none" : ""}
          >
            {panel}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
