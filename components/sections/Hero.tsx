"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Activity, ArrowRight, HardDrive, Hospital, MessageCircle, Rocket, ShieldCheck } from "lucide-react";
import type { PointerEvent } from "react";
import { Button } from "@/components/design";
import { MagneticButton } from "@/components/design/MagneticButton";
import { openChat } from "@/components/nav";
import { profile } from "@/lib/profile";

const ease = [0.22, 1, 0.36, 1] as const;

const badges = [
  { icon: Hospital, text: "14 hospital branches", pos: "left-[-4%] top-[10%]", z: 60, delay: 1.1 },
  { icon: ShieldCheck, text: "Sophos firewall + VPN", pos: "right-[-3%] top-[46%]", z: 80, delay: 1.3 },
  { icon: HardDrive, text: "Synology NAS backup", pos: "left-[6%] bottom-[-5%]", z: 50, delay: 1.5 },
];

function HeroVisual() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 18 });
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 18 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["20%", "80%"]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      // Starts visible (no opacity fade) so the hero image counts as painted for LCP before JS runs.
      initial={reduce ? false : { scale: 0.96, y: 24 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ duration: 1.3, ease }}
      className="relative [perspective:1400px]"
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {/* glow behind the frame */}
      <div aria-hidden="true" className="absolute -inset-[8%] bg-[radial-gradient(closest-side,rgba(21,101,255,0.45),transparent)]" />

      <motion.div style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }} className="relative">
        <div className="relative overflow-hidden rounded-[28px] border border-cyan/40 shadow-[0_0_0_1px_rgba(25,182,255,0.15),0_30px_80px_-20px_rgba(21,101,255,0.8)]">
          <Image
            src="/hero.webp"
            alt={`${profile.name}, IT Manager, with servers, cloud, security and network systems`}
            width={1672}
            height={941}
            preload
            fetchPriority="high"
            sizes="(min-width:1024px) 58vw, 100vw"
            className="block h-auto w-full"
          />
          {/* glare that follows the mouse */}
          <motion.div
            aria-hidden="true"
            style={{ left: glareX }}
            className="pointer-events-none absolute top-0 h-full w-1/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent mix-blend-overlay"
          />
          {/* one-time light sweep on load */}
          {!reduce && (
            <motion.div
              aria-hidden="true"
              initial={{ x: "-120%" }}
              animate={{ x: "320%" }}
              transition={{ duration: 1.6, delay: 0.9, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-cyan/25 to-transparent"
            />
          )}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/50 via-transparent to-transparent" />
        </div>

        {/* floating badges at different depths */}
        {badges.map(({ icon: Ic, text, pos, z, delay }) => (
          <motion.div
            key={text}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay, ease }}
            style={{ z }}
            className={`absolute hidden sm:block ${pos}`}
          >
            <div className="glass floaty flex items-center gap-2.5 rounded-2xl !bg-[#0A142E]/85 px-4 py-2.5" style={{ animationDelay: `${delay}s` }}>
              <Ic className="h-5 w-5 text-cyan" strokeWidth={1.7} aria-hidden="true" />
              <span className="whitespace-nowrap text-sm font-semibold text-snow">{text}</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <section id="top" className="relative overflow-hidden pt-[72px]">
      <div className="starfield pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-[1500px] items-center gap-10 px-5 pb-14 pt-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-12 lg:px-6 lg:pb-16 lg:pt-14 xl:pl-24">
        {/* Text */}
        <div className="relative z-10 order-2 text-center lg:order-1 lg:text-left">
          <motion.h1 {...rise(0.15)} className="font-display text-5xl font-bold tracking-tight text-snow sm:text-6xl xl:text-7xl">
            Kalirasu <span className="text-cyan text-glow">K</span>
          </motion.h1>

          <motion.div {...rise(0.3)} className="mt-6 inline-block text-left lg:border-l-4 lg:border-cyan lg:pl-5">
            <p className="font-display text-2xl font-semibold text-snow sm:text-4xl">{profile.role}</p>
            <p className="mt-1 text-lg text-snow/85 sm:text-2xl">{profile.headline}</p>
          </motion.div>

          <motion.p {...rise(0.45)} className="mx-auto mt-6 max-w-[34rem] text-base leading-relaxed text-snow/80 sm:text-lg lg:mx-0 lg:border-l-4 lg:border-cyan/60 lg:pl-5">
            Leading IT operations, infrastructure, security and digital systems across multi-location healthcare and retail environments.
          </motion.p>

          <motion.div {...rise(0.6)} className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <MagneticButton
              href="#experience"
              size="lg"
              icon={<Rocket className="h-5 w-5" aria-hidden="true" />}
              iconRight={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Explore experience
            </MagneticButton>
            <Button variant="secondary" size="lg" onClick={() => openChat()} icon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}>
              Ask AI Kalirasu
            </Button>
          </motion.div>

          <motion.p {...rise(0.75)} className="mt-6 inline-flex items-center gap-2 text-sm text-mist">
            <Activity className="h-4 w-4 text-ok" aria-hidden="true" />
            Open to full-time, part-time and freelance work
          </motion.p>
        </div>

        {/* Visual */}
        <div className="order-1 lg:order-2">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
