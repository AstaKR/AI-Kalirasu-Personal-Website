/**
 * Lightweight SVG version of the 3D robot, used on phones, low-memory devices,
 * browsers without WebGL and while the 3D scene loads. Matches Robot3D's look:
 * glossy head, dark visor, cyan arc eyes, violet headphones, glowing ring platform.
 *
 * The platform and the head are separate SVGs: only the head's HTML wrapper floats,
 * so the browser moves it on the GPU instead of repainting the filtered SVG each frame.
 */
const glow = (
  <filter id="rs-glow" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="3" result="b" />
    <feMerge>
      <feMergeNode in="b" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

export default function RobotStatic() {
  return (
    <div className="relative h-full w-full" aria-hidden="true">
      {/* platform rings (static) */}
      <svg viewBox="0 0 320 230" className="absolute inset-0 h-full w-full">
        <defs>{glow}</defs>
        <ellipse cx="160" cy="200" rx="84" ry="16" fill="#19B6FF" opacity="0.16" />
        <ellipse cx="160" cy="200" rx="86" ry="17" fill="none" stroke="#19B6FF" strokeWidth="3" filter="url(#rs-glow)" />
        <ellipse cx="160" cy="200" rx="116" ry="23" fill="none" stroke="#1565FF" strokeWidth="1.6" strokeDasharray="300 90" opacity="0.8" />
      </svg>

      {/* head (floats) */}
      <div className="floaty absolute inset-0 will-change-transform">
        <svg viewBox="0 0 320 230" className="h-full w-full">
          <defs>
            <radialGradient id="rs-shell" cx="38%" cy="30%" r="75%">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.55" stopColor="#dcefff" />
              <stop offset="1" stopColor="#7aa8e8" />
            </radialGradient>
            <radialGradient id="rs-visor" cx="45%" cy="35%" r="70%">
              <stop offset="0" stopColor="#0d2240" />
              <stop offset="1" stopColor="#020a16" />
            </radialGradient>
            <linearGradient id="rs-phone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8f9bff" />
              <stop offset="1" stopColor="#4f5bff" />
            </linearGradient>
          </defs>
          <rect x="76" y="72" width="22" height="42" rx="10" fill="url(#rs-phone)" filter="url(#rs-glow)" />
          <rect x="222" y="72" width="22" height="42" rx="10" fill="url(#rs-phone)" filter="url(#rs-glow)" />
          <circle cx="160" cy="93" r="68" fill="url(#rs-shell)" />
          <ellipse cx="160" cy="98" rx="52" ry="38" fill="url(#rs-visor)" />
          <ellipse cx="146" cy="80" rx="22" ry="7" fill="#ffffff" opacity="0.08" />
          <g fill="none" stroke="#7ff3ff" strokeWidth="5" strokeLinecap="round" filter="url(#rs-glow)">
            <path d="M131 103 a12 12 0 0 1 24 0" />
            <path d="M165 103 a12 12 0 0 1 24 0" />
          </g>
        </svg>
      </div>
    </div>
  );
}
