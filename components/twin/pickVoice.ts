// Chooses the best built-in browser voice for the twin. Returns null when none fits.
export type VoiceLike = { name: string; lang: string; localService?: boolean };

const MALE_IN = /male|ravi|prabhat|hemant/i;

export function pickVoice<V extends VoiceLike>(voices: V[], lang: "en" | "ta"): V | null {
  const is = (v: V, prefix: string) => v.lang.toLowerCase().replace("_", "-").startsWith(prefix);
  if (lang === "ta") return voices.find((v) => is(v, "ta")) ?? null;
  return (
    voices.find((v) => is(v, "en-in") && MALE_IN.test(v.name)) ??
    voices.find((v) => is(v, "en-in")) ??
    voices.find((v) => is(v, "en")) ??
    null
  );
}
