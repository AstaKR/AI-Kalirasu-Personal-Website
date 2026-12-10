import "server-only";
// The only place that reads AI secrets. Never import this from client code.

export type ProviderId = "hf" | "groq";
export type AiConfig = {
  hf?: { token: string; model: string };
  groq?: { key: string; model: string };
  order: ProviderId[];
  dailyCap: number;
};

type Env = Record<string, string | undefined>;

export function readConfig(env: Env = process.env): AiConfig {
  const hf = env.HF_TOKEN ? { token: env.HF_TOKEN, model: env.HF_MODEL || "meta-llama/Llama-3.3-70B-Instruct" } : undefined;
  const groq = env.GROQ_API_KEY ? { key: env.GROQ_API_KEY, model: env.GROQ_MODEL || "llama-3.3-70b-versatile" } : undefined;
  const configured = (id: string): id is ProviderId => (id === "hf" && !!hf) || (id === "groq" && !!groq);
  const wanted = env.CHAT_PROVIDER_ORDER ? env.CHAT_PROVIDER_ORDER.split(",").map((s) => s.trim()) : ["hf", "groq"];
  const order = [...new Set(wanted)].filter(configured);
  const cap = Number.parseInt(env.CHAT_DAILY_CAP ?? "", 10);
  return { hf, groq, order, dailyCap: Number.isFinite(cap) && cap > 0 ? cap : 300 };
}
