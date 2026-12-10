// Request guards for the chat API. Pure: no secrets, no network.

export type ChatMessage = { role: "user" | "assistant"; content: string };

export const MAX_CHARS = 1000;
export const MAX_HISTORY = 10;
/** Earlier answers can be longer than a question; they are trimmed, never rejected. */
export const MAX_ANSWER_CHARS = 2000;

export function sanitizeMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const msgs: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    if (role === "user" && content.length > MAX_CHARS) return null;
    msgs.push({ role, content: role === "assistant" ? content.slice(0, MAX_ANSWER_CHARS) : content });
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

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** The IST calendar day a timestamp falls in. */
export const istDay = (now: number) => Math.floor((now + IST_OFFSET_MS) / DAY_MS);

/** Start of the next IST day, as a UTC timestamp. */
export const nextIstMidnight = (now: number) => (istDay(now) + 1) * DAY_MS - IST_OFFSET_MS;

/** Site-wide cap on chat requests per IST calendar day (protects the free provider credit). */
export function createDailyCap(max: number) {
  let day = -1;
  let count = 0;
  return (now: number = Date.now()): boolean => {
    const d = istDay(now);
    if (d !== day) {
      day = d;
      count = 0;
    }
    if (count >= max) return false;
    count++;
    return true;
  };
}
