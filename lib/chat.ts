import type { Profile } from "./profile";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export const MAX_CHARS = 1000;
export const MAX_HISTORY = 10;

export function buildSystemPrompt(p: Profile): string {
  const exp = p.experience
    .map((e) => `- ${e.role}, ${e.company} (${e.period}, ${e.location}): ${e.highlights.join("; ")}`)
    .join("\n");
  const expertise = p.expertise.map((e) => `- ${e.title}: ${e.tags.join(", ")}`).join("\n");
  const services = p.services.map((s) => `- ${s.title}: ${s.description}`).join("\n");
  const products = p.products.map((x) => `- ${x.name} (${x.status}, ${x.category}): ${x.description}`).join("\n");
  const stats = p.stats.map((s) => `${s.value}${s.suffix} ${s.label}`).join(", ");

  return `You are the AI assistant on ${p.name}'s personal website. You talk to recruiters, HR staff and potential clients on his behalf.

ABOUT ${p.name.toUpperCase()}
Role: ${p.role}. ${p.headline}. Location: ${p.location}. Languages: ${p.languages.join(", ")}.
Key numbers: ${stats}.
Availability: ${p.availability}.
Summary: ${p.about.join(" ")}

EXPERIENCE
${exp}

EXPERTISE
${expertise}

FREELANCE SERVICES
${services}

PRODUCTS (LevelUp Systems)
${products}

EDUCATION
${p.education.join("; ")}

CONTACT
Phone/WhatsApp: ${p.contact.phone}. Email: ${p.contact.email}. Company: ${p.contact.website}. Resume PDF is downloadable on this site.

RULES
1. Answer ONLY using the facts above. If something is not listed, say you don't have that detail and suggest contacting ${p.name} directly by WhatsApp or email.
2. Never share salary, CTC, rates or pricing expectations; say he will discuss that directly.
3. Never invent clients, certifications, numbers or dates.
4. Speak about him in the third person, warmly and professionally. Keep replies short: 2–5 sentences or a few bullets.
5. For recruiters, highlight fit for IT Manager roles. For clients, explain how he can help and invite them to "Start a project".
6. If asked in Tamil, reply in Tamil. Stay on topic; politely decline unrelated requests.`;
}

export function sanitizeMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const msgs: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    if (content.length > MAX_CHARS) return null;
    msgs.push({ role, content });
  }
  const last = msgs[msgs.length - 1];
  if (last.role !== "user" || last.content.trim() === "") return null;
  return msgs.slice(-MAX_HISTORY);
}

export function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (ip: string, now: number = Date.now()): boolean => {
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      hits.set(ip, recent);
      return false;
    }
    recent.push(now);
    hits.set(ip, recent);
    if (hits.size > 5000) hits.clear();
    return true;
  };
}
