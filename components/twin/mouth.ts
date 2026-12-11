// How open the twin's mouth is (0–1), over time. Pure: the caller passes the clock.
// Browser voices give word timings but no loudness, so words start a syllable-like pattern;
// the recorded greeting drives it by loudness instead.

const ATTACK_TAU = 20; // ms; about 60 ms to open
const RELEASE_TAU = 40; // ms; about 120 ms to close
const BUMP = 180; // ms per syllable bump

export function createMouth() {
  let v = 0;
  let last = 0;
  let mode: "off" | "words" | "level" = "off";
  let start = 0;
  let level = 0;

  const target = (now: number) => {
    if (mode === "level") return level;
    if (mode !== "words") return 0;
    const since = Math.max(0, now - start);
    const frac = (since % BUMP) / BUMP;
    const amp = Math.floor(since / BUMP) % 2 === 0 ? 0.9 : 0.6;
    return amp * Math.sin(Math.PI * frac);
  };
  const advance = (now: number) => {
    const dt = Math.max(0, now - last);
    last = Math.max(last, now);
    const t = target(now);
    const tau = t > v ? ATTACK_TAU : RELEASE_TAU;
    v += (t - v) * (1 - Math.exp(-dt / tau));
    v = Math.min(1, Math.max(0, v));
  };

  return {
    word(now: number) {
      advance(now);
      mode = "words";
      start = now;
    },
    level(x: number, now: number) {
      advance(now);
      mode = "level";
      level = Math.min(1, Math.max(0, x));
    },
    stop(now: number) {
      advance(now);
      mode = "off";
    },
    value(now: number) {
      advance(now);
      return v;
    },
  };
}
export type Mouth = ReturnType<typeof createMouth>;
