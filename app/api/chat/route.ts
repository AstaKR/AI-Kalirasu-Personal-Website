import Groq from "groq-sdk";
import { createRateLimiter, sanitizeMessages } from "@/lib/ai/guard";
import { buildKnowledge, buildSystemPrompt } from "@/lib/ai/knowledge";
import { profile } from "@/lib/profile";
import { projects } from "@/lib/projects";

const SYSTEM_PROMPT = buildSystemPrompt(buildKnowledge(profile, projects), "en");
const limit = createRateLimiter(20, 10 * 60 * 1000);

const errorText = (text: string, status: number) =>
  new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!limit(ip)) {
    return errorText("You've sent a lot of messages. Please wait a few minutes, or contact Kalirasu directly on WhatsApp.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorText("Invalid request.", 400);
  }
  const messages = sanitizeMessages((body as { messages?: unknown })?.messages);
  if (!messages) return errorText("Please type a question (up to 1000 characters).", 400);

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return errorText("The AI assistant isn't switched on yet. Please contact Kalirasu directly on WhatsApp or email.", 503);
  }

  try {
    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      temperature: 0.4,
      max_tokens: 400,
      stream: true,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of completion) {
            const text = chunk.choices[0]?.delta?.content;
            if (text) controller.enqueue(encoder.encode(text));
          }
        } catch {
          controller.enqueue(encoder.encode("\n\n(The AI was interrupted. Please try again.)"));
        } finally {
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Groq error", err);
    return errorText("The AI is busy right now. Please try again shortly, or contact Kalirasu on WhatsApp or email.", 502);
  }
}
