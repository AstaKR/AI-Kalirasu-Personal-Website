// A light SVG stand-in for the old 3D network globe: a wireframe sphere whose meridians turn
// with CSS, and 14 glowing hubs (one per hospital branch) linked by faint lines. No WebGL.

const R = 70;
const CX = 100;
const CY = 95;
const round = (n: number) => Math.round(n * 10) / 10;

// 14 points spread over a sphere (Fibonacci spiral), viewed from the front; back ones are dimmer.
const hubs = Array.from({ length: 14 }, (_, i) => {
  const y = 1 - ((i + 0.5) / 14) * 2;
  const r = Math.sqrt(1 - y * y);
  const t = i * Math.PI * (3 - Math.sqrt(5));
  return { x: round(CX + Math.cos(t) * r * R), y: round(CY + y * R), front: Math.sin(t) >= 0 };
});

const meridians = [0, 1, 2, 3];
const latitudes = [-0.6, -0.3, 0, 0.3, 0.6];

export default function GlobeSvg() {
  return (
    <svg viewBox="0 0 200 190" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="globe-fill" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FF9A4D" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.04" />
        </radialGradient>
      </defs>
      <circle cx={CX} cy={CY} r={R} fill="url(#globe-fill)" stroke="#FF9A4D" strokeOpacity="0.45" />
      {latitudes.map((l) => (
        <ellipse key={l} cx={CX} cy={round(CY + l * R)} rx={round(Math.sqrt(1 - l * l) * R)} ry={round(Math.sqrt(1 - l * l) * R * 0.18)} fill="none" stroke="#FF9A4D" strokeOpacity="0.18" />
      ))}
      {meridians.map((m) => (
        <ellipse
          key={m}
          className="globe-meridian"
          style={{ animationDelay: `${-m * 3}s` }}
          cx={CX}
          cy={CY}
          rx={R}
          ry={R}
          fill="none"
          stroke="#FF9A4D"
          strokeOpacity="0.28"
        />
      ))}
      <polyline points={hubs.map((h) => `${h.x},${h.y}`).join(" ")} fill="none" stroke="#7C3AED" strokeOpacity="0.35" strokeDasharray="3 4" />
      {hubs.map((h, i) => (
        <circle key={i} data-hub cx={h.x} cy={h.y} r={h.front ? 3 : 2} fill="#FF9A4D" opacity={h.front ? 0.95 : 0.4} className={h.front ? "globe-hub" : undefined} style={{ animationDelay: `${(i % 5) * 0.4}s` }} />
      ))}
    </svg>
  );
}
