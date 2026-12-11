import { AllProvidersFailedError, NoProviderError, chatStream, createBreaker, providersFrom, readConfig } from "@/lib/ai";
import { createDailyCap, createRateLimiter, sanitizeMessages } from "@/lib/ai/guard";
import { buildKnowledge, buildSystemPrompt } from "@/lib/ai/knowledge";
import { detectLanguage } from "@/lib/ai/language";
import { profile } from "@/lib/profile";
import { projects } from "@/lib/projects";
import { sectionLabel } from "@/lib/chatSections";
import { socialKnowledge, socialLinks } from "@/lib/social";

// Runs on the Node.js runtime (the default; cacheComponents forbids the "runtime" segment option).
export const maxDuration = 30;

const KNOWLEDGE = [buildKnowledge(profile, projects), socialKnowledge(socialLinks())].filter(Boolean).join("\n");
const limit = createRateLimiter(20, 10 * 60 * 1000);
const breaker = createBreaker();
let dailyCap: ReturnType<typeof createDailyCap> | undefined;

const CONTACT = " You can also reach Kalirasu on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com).";
const errorText = (text: string, status: number) =>
  new Response(text + CONTACT, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!limit(ip)) return errorText("You've sent a lot of messages. Please wait a few minutes.", 429);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorText("Invalid request.", 400);
  }
  const messages = sanitizeMessages((body as { messages?: unknown })?.messages);
  if (!messages) return errorText("Please type a question (up to 1000 characters).", 400);

  const config = readConfig();
  if (config.order.length === 0) return errorText("The AI assistant isn't switched on yet.", 503);

  dailyCap ??= createDailyCap(config.dailyCap);
  if (!dailyCap()) return errorText("The AI assistant has answered a lot of questions today. Please try again tomorrow.", 429);

  const lang = detectLanguage(messages[messages.length - 1].content);
  try {
    const { provider, stream } = await chatStream({
      order: config.order,
      providers: providersFrom(config),
      messages: [{ role: "system", content: buildSystemPrompt(KNOWLEDGE, lang, {
            voice: (body as { mode?: unknown })?.mode === "voice",
            section: sectionLabel((body as { section?: unknown })?.section),
          }) }, ...messages],
      signal: request.signal,
      breaker,
    });
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Chat-Provider": provider },
    });
  } catch (err) {
    if (err instanceof NoProviderError) return errorText("The AI assistant isn't switched on yet.", 503);
    if (err instanceof AllProvidersFailedError) {
      return errorText("The AI is busy right now. Please try again shortly.", 502);
    }
    console.error("chat error", err instanceof Error ? err.name : "unknown");
    return errorText("Something went wrong. Please try again.", 500);
  }
}
