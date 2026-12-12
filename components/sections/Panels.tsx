import {
  ArrowRight, ArrowUpRight, Cloud, Code2, HardDrive, HeartPulse, Layers, Monitor, Network, Send, ShieldCheck, ShoppingCart, Activity, Server,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { AskButton } from "@/components/design/AskButton";
import { AskChip } from "@/components/design/AskChip";
import RobotStatic from "@/components/three/RobotStatic";
import { profile } from "@/lib/profile";
import AskControls from "./AskControls";
import GlobeSvg from "./GlobeSvg";
import Journey from "./Journey";

/* Sunset showcase under the hero: expertise and journey on the left; operations, products,
   the AI assistant and a contact prompt on the right. Server HTML; only the ask controls run JS. */

const tiles = [
  { icon: HeartPulse, label: "Healthcare IT", title: "Healthcare IT & HMS" },
  { icon: Server, label: "Infrastructure", title: "Servers & Storage" },
  { icon: ShieldCheck, label: "Cybersecurity", title: "Network & Security" },
  { icon: Cloud, label: "Cloud & DevOps", title: "Cloud & Automation" },
  { icon: Code2, label: "Software Dev", title: "Software Products" },
  { icon: Layers, label: "IT Operations", title: "IT Leadership" },
];

const areas = [
  { icon: Activity, text: "Healthcare IT Operations", pos: "left-3 top-3" },
  { icon: ShoppingCart, text: "Retail IT Operations", pos: "right-3 top-3" },
  { icon: Code2, text: "Software & Products", pos: "right-3 bottom-3" },
];

const status = [
  { icon: Monitor, label: "Retail uptime", value: "99%+", note: "OTTO, 85+ stores" },
  { icon: HardDrive, label: "Data backup", value: "Protected", note: "Synology NAS" },
  { icon: Network, label: "Branch connectivity", value: "14 / 14", note: "Sophos VPN" },
];

const badge: Record<string, string> = {
  Live: "border-ok/50 bg-ok/10 text-ok",
  "In Development": "border-violet/50 bg-violet/10 text-violet",
};

const chips = ["Why hire Kalirasu?", "Hospital IT experience", "Can he set up NAS backup?"];

function Card({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={`glass rounded-3xl p-5 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

function Expertise() {
  return (
    <div>
      <p className="eyebrow">My Expertise</p>
      <h2 className="mt-2 font-display text-3xl font-bold leading-tight text-snow sm:text-4xl">
        Technology Across <span className="text-sunset">Industries</span>
      </h2>
      <p className="mt-3 max-w-md text-sm text-mist">A practical blend of IT operations, infrastructure, software and business technology.</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {tiles.map(({ icon: Ic, label, title }) => {
          const tags = profile.expertise.find((e) => e.title === title)?.tags ?? [];
          return (
            <li key={label} data-glow="" className="glass glass-tile flex flex-col items-center gap-2 rounded-2xl px-2 py-4 text-center" title={tags.join(", ")}>
              <Ic className="h-8 w-8 text-pink" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-sm font-medium text-snow">{label}</span>
              <span className="sr-only">: {tags.join(", ")}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Operations() {
  return (
    <Card>
      <div className="relative h-[220px] overflow-hidden rounded-2xl border border-cyan/10 bg-bg/50">
        <div aria-hidden="true" className="absolute inset-0">
          <GlobeSvg />
        </div>
        {areas.map(({ icon: Ic, text, pos }) => (
          <span key={text} className={`absolute ${pos} inline-flex items-center gap-2 rounded-xl border border-cyan/30 bg-navy/85 px-3 py-2 text-xs font-semibold text-snow`}>
            <Ic className="h-4 w-4 text-cyan" aria-hidden="true" />
            {text}
          </span>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {status.map(({ icon: Ic, label, value, note }) => (
          <div key={label} className="rounded-2xl border border-cyan/15 bg-raised/40 p-3">
            <div className="flex items-start gap-2">
              <Ic className="mt-0.5 h-4 w-4 shrink-0 text-cyan" strokeWidth={1.6} aria-hidden="true" />
              <span className="text-xs leading-tight text-snow/85">{label}</span>
            </div>
            <div className="mt-2 font-display text-lg font-bold text-ok">{value}</div>
            <div className="text-xs text-mist">{note}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ProductRow() {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">LevelUp Systems</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-snow">My Technology Products</h2>
        </div>
        <a href="#products" className="btn btn-secondary btn-md !min-h-11 !rounded-full text-sm">
          Explore All Products <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {profile.products.map((p) => (
          <li key={p.id} data-glow="" className="glass glass-tile flex flex-col rounded-2xl p-4">
            <span className={`self-end rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge[p.status] ?? "border-cyan/40 text-cyan"}`}>{p.status}</span>
            <h3 className="mt-2 font-display text-lg font-semibold text-snow">{p.name}</h3>
            <p className="mt-1 flex-1 text-xs leading-relaxed text-mist">{p.category}</p>
            <AskChip question={`What is ${p.name} and who is it for?`} label={`Ask the AI about ${p.name}`} className="-ml-3 mt-2 self-start" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Assistant() {
  return (
    <Card id="ai-kalirasu" className="scroll-mt-24">
      <div className="grid items-center gap-4 sm:grid-cols-[150px_1fr]">
        <div className="relative mx-auto h-[170px] w-[150px]" aria-hidden="true">
          <div data-depth="2" className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(124,58,237,0.45),transparent)]" />
          <RobotStatic />
        </div>
        <div className="text-center sm:text-left">
          <h2 className="font-display text-2xl font-bold text-snow">
            AI Kalirasu <span className="ml-1 inline-block h-2.5 w-2.5 rounded-full bg-ok align-middle" aria-hidden="true" />
          </h2>
          <p className="text-sm font-semibold text-snow/90">Your Portfolio Assistant</p>
          <p className="mt-2 text-sm text-mist">Ask about my experience, projects, skills, services or opportunities.</p>
          <AskButton variant="primary" className="mt-4 !rounded-full" icon={<Send className="h-4 w-4" aria-hidden="true" />}>
            Chat with AI Kalirasu
          </AskButton>
        </div>
      </div>
      <div className="flex flex-col items-center">
        <AskControls chips={chips} />
      </div>
    </Card>
  );
}

function BuildTogether() {
  return (
    <Card className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-display text-2xl font-bold text-snow">
          Let’s Build <span className="text-sunset">Something Together</span>
        </h2>
        <p className="mt-1 text-sm text-mist">Have a project, opportunity or collaboration in mind? I’d love to hear from you.</p>
      </div>
      <a href="#contact" className="btn btn-sunset btn-lg shrink-0 !rounded-full">
        Get in Touch <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </Card>
  );
}

export default function Panels() {
  return (
    <section aria-label="Expertise, journey, products and AI assistant" className="relative mx-auto mt-12 max-w-[1500px] px-5 pb-16 lg:px-6 xl:pl-24">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
        <div className="flex flex-col gap-12">
          <Reveal><Expertise /></Reveal>
          <Reveal><Journey /></Reveal>
        </div>
        <div className="flex flex-col gap-6">
          <Reveal><Operations /></Reveal>
          <Reveal><ProductRow /></Reveal>
          <Reveal><Assistant /></Reveal>
          <Reveal><BuildTogether /></Reveal>
        </div>
      </div>
    </section>
  );
}
