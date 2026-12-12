import Image from "next/image";
import { HardDrive, Hospital, ShieldCheck } from "lucide-react";
import { profile } from "@/lib/profile";

/*
 * Overlay geometry is in the image's own pixel space (viewBox 1672 x 941), so it stays aligned
 * at every width: the plate is never cropped. Measured from public/hero.webp:
 *   painted base rings ~ (552, 828); painted globe centre ~ (1129, 311), radius ~ 284.
 */
const W = 1672;
const H = 941;
const RING = { cx: 552, cy: 828, rx: 500, ry: 76 };
const ORBIT = { cx: 1129, cy: 311, r: 352, squash: 0.26, tilt: -12 };

const badges = [
  { icon: Hospital, text: "14 hospital branches", pos: "left-[-3%] top-[7%]" },
  { icon: ShieldCheck, text: "Sophos firewall + VPN", pos: "right-[-3%] top-[44%]" },
  { icon: HardDrive, text: "Synology NAS backup", pos: "right-[7%] bottom-[-6%]" },
];

export default function HeroPlate() {
  return (
    <div data-parallax="1" className="relative">
      <div data-hero-step="portrait" className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[10%] bg-[radial-gradient(closest-side,rgba(124,58,237,0.42),transparent)]"
        />
        <div
          data-hero-plate=""
          className="relative overflow-hidden rounded-[28px] border border-cyan/40 shadow-[0_0_0_1px_rgba(255,154,77,0.15),0_30px_80px_-20px_rgba(124,58,237,0.8)]"
        >
          <Image
            src="/hero.webp"
            alt={`${profile.name}, IT Manager, with servers, cloud, security and network systems`}
            width={W}
            height={H}
            preload
            fetchPriority="high"
            sizes="(min-width:1024px) 50vw, 100vw"
            className="block h-auto w-full"
          />
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              {/* back half of the ring fades out, so it reads as wrapping around the portrait */}
              <linearGradient id="hero-ring-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FF9A4D" stopOpacity="0.05" />
                <stop offset="0.55" stopColor="#FF9A4D" stopOpacity="0.9" />
                <stop offset="1" stopColor="#F7F4FF" stopOpacity="1" />
              </linearGradient>
              <radialGradient id="hero-dot-grad">
                <stop offset="0" stopColor="#F7F4FF" />
                <stop offset="0.4" stopColor="#FF9A4D" />
                <stop offset="1" stopColor="#FF9A4D" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g data-hero-step="ring" data-depth="2" className="hero-ring">
              <ellipse
                className="hero-ring-draw"
                cx={RING.cx}
                cy={RING.cy}
                rx={RING.rx}
                ry={RING.ry}
                fill="none"
                stroke="url(#hero-ring-grad)"
                strokeWidth="4"
                pathLength={1}
              />
              <ellipse className="hero-ring-pulse" cx={RING.cx} cy={RING.cy} rx={RING.rx} ry={RING.ry} fill="none" stroke="#FF9A4D" strokeOpacity="0.35" strokeWidth="2" />
              <ellipse className="hero-ring-ripple" cx={RING.cx} cy={RING.cy} rx={RING.rx} ry={RING.ry} fill="none" stroke="#F7F4FF" strokeWidth="3" />
            </g>

            <g data-hero-step="orbit" transform={`rotate(${ORBIT.tilt} ${ORBIT.cx} ${ORBIT.cy}) translate(${ORBIT.cx} ${ORBIT.cy}) scale(1 ${ORBIT.squash})`}>
              <circle r={ORBIT.r} fill="none" stroke="#FF9A4D" strokeOpacity="0.28" strokeWidth="3" />
              <g className="hero-orbit-spin">
                <circle cx={ORBIT.r} cy="0" r="22" fill="url(#hero-dot-grad)" />
                <circle cx={-ORBIT.r} cy="0" r="14" fill="url(#hero-dot-grad)" />
                <circle cx="0" cy={ORBIT.r} r="10" fill="url(#hero-dot-grad)" />
              </g>
            </g>
          </svg>
          {/* sunset grade: warms the blue studio photo to match the page (decorative) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(200deg,rgba(124,58,237,0.45),transparent_45%,rgba(255,122,69,0.40))] mix-blend-color" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(255,138,76,0.18),transparent_40%)]" />
          {/* glare that follows the mouse (desktop), positioned by HeroInteractions */}
          <div data-hero-glare="" aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-1/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 mix-blend-overlay" />
        </div>

        {badges.map(({ icon: Ic, text, pos }, i) => (
          <div key={text} data-hero-step="copy" className={`absolute hidden sm:block ${pos}`}>
            <div className="glass float-soft flex items-center gap-2.5 rounded-2xl !bg-[#16112E]/85 px-4 py-2.5" style={{ animationDelay: `${i * 1.3}s` }}>
              <Ic className="h-5 w-5 text-cyan" strokeWidth={1.7} aria-hidden="true" />
              <span className="whitespace-nowrap text-sm font-semibold text-snow">{text}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
