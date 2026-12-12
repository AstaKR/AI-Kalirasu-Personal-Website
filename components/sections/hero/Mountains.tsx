/** Layered sunset mountain silhouettes. Static SVG: no images, no animation. */
export default function Mountains({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 260" preserveAspectRatio="none" aria-hidden="true" className={`mountains ${className}`}>
      <defs>
        <linearGradient id="mtn-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5B2A6E" stopOpacity="0.55" />
          <stop offset="1" stopColor="#1E1338" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="mtn-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A1747" />
          <stop offset="1" stopColor="#0B0820" />
        </linearGradient>
        <linearGradient id="mtn-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFA24D" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FF8A5C" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FF6FA8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 150 L120 96 L210 132 L330 60 L450 118 L560 84 L690 140 L820 70 L950 120 L1080 52 L1210 112 L1330 80 L1460 128 L1600 90 V260 H0 Z" fill="url(#mtn-far)" />
      <path d="M0 150 L120 96 L210 132 L330 60 L450 118 L560 84 L690 140 L820 70 L950 120 L1080 52 L1210 112 L1330 80 L1460 128 L1600 90" fill="none" stroke="url(#mtn-rim)" strokeWidth="1.5" />
      <path d="M0 210 L150 160 L280 196 L420 140 L560 190 L700 150 L860 204 L1000 158 L1150 200 L1300 150 L1450 192 L1600 164 V260 H0 Z" fill="url(#mtn-near)" />
    </svg>
  );
}
