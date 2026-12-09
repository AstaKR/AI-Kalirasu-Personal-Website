"use client";

import { lockScroll, unlockScroll } from "@/components/motion/engine/scroll";
import { syncLock } from "@/lib/motion";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, BriefcaseBusiness, FileDown, Rocket, SendHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile, whatsappLink } from "@/lib/profile";

type Msg = { role: "user" | "assistant"; content: string; error?: boolean };

const starters: Record<string, string[]> = {
  "For recruiters": [
    "Why is Kalirasu a good fit for an IT Manager role?",
    "What hospital IT experience does he have?",
    "Is he available to join, and where?",
  ],
  "For clients": [
    "Can he set up a firewall and VPN for my branches?",
    "I need NAS backup for my clinic. Can he help?",
    "What is ASTA Desk?",
  ],
};

const MAX = 1000;

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<{ question?: string }>).detail?.question;
      if (q) sendRef.current(q);
    };
    window.addEventListener("open-chat", handler);
    return () => window.removeEventListener("open-chat", handler);
  }, []);

  // On phones the panel covers the screen, so the page behind it stops scrolling. The lock
  // follows the breakpoint while open (rotating or widening the window releases it).
  useEffect(() => {
    if (!open) return;
    const phone = window.matchMedia("(max-width: 639px)");
    let held = syncLock(phone.matches, false, lockScroll, unlockScroll);
    const onChange = () => (held = syncLock(phone.matches, held, lockScroll, unlockScroll));
    phone.addEventListener("change", onChange);
    return () => {
      phone.removeEventListener("change", onChange);
      syncLock(false, held, lockScroll, unlockScroll);
    };
  }, [open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  const sendRef = useRef<(q: string) => void>(() => {});
  useEffect(() => {
    sendRef.current = send;
  });

  async function send(text: string) {
    const content = text.trim().slice(0, MAX);
    if (!content || loading) return;
    const history = [...messages.filter((m) => !m.error), { role: "user" as const, content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-10).map(({ role, content }) => ({ role, content })) }),
      });
      if (!res.ok || !res.body) {
        const msg = (await res.text().catch(() => "")) || "The AI is busy right now.";
        setMessages([...history, { role: "assistant", content: msg, error: true }]);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: acc }]);
      }
    } catch {
      setMessages([...history, { role: "assistant", content: "Connection problem. Try again, or message Kalirasu on WhatsApp.", error: true }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <motion.button
        // Starts with the visible text ("Ask AI" / "Close") so voice-control users can say it (WCAG 2.5.3).
        aria-label={open ? "Close AI chat" : "Ask AI Kalirasu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.6, type: "spring" }}
        className="btn btn-primary fixed bottom-5 right-5 z-50 flex h-14 cursor-pointer items-center gap-2 rounded-full px-5 font-display font-semibold"
      >
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Bot className="h-6 w-6" aria-hidden="true" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask AI"}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Chat with Kalirasu's AI assistant"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            data-lenis-prevent
            className="glass fixed bottom-24 left-3 right-3 z-50 flex max-h-[74svh] flex-col overflow-hidden rounded-3xl !bg-[#0A142E]/95 sm:left-auto sm:right-5 sm:w-[410px]"
          >
            <div className="flex items-center gap-3 border-b border-cyan/15 px-5 py-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-snow to-blue shadow-[0_0_20px_-2px_#19B6FF]">
                <Bot className="h-6 w-6 text-bg" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display font-semibold text-snow">Ask AI Kalirasu</p>
                <p className="text-xs text-mist">Answers from his real experience</p>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm" aria-live="polite">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <p className="text-snow/85">Ask anything about Kalirasu&apos;s experience, skills, services or availability.</p>
                  {Object.entries(starters).map(([group, qs]) => (
                    <div key={group}>
                      <p className="mb-2 text-xs text-mist">{group}</p>
                      <div className="flex flex-col gap-2">
                        {qs.map((q) => (
                          <button
                            key={q}
                            onClick={() => send(q)}
                            className="glass glass-tile min-h-11 cursor-pointer rounded-xl px-3 py-2 text-left text-snow/90"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 leading-relaxed ${
                      m.role === "user"
                        ? "bg-gradient-to-b from-[#2b8cff] to-[#1260d6] text-white"
                        : m.error
                          ? "border border-amber-400/30 bg-amber-400/10 text-amber-100"
                          : "border border-cyan/10 bg-white/5 text-snow/90"
                    }`}
                  >
                    {m.content || (
                      <span className="inline-flex gap-1" aria-label="AI is typing">
                        <Dot />
                        <Dot d={0.15} />
                        <Dot d={0.3} />
                      </span>
                    )}
                    {m.error && (
                      <a href={whatsappLink("Hi Kalirasu, I saw your website.")} target="_blank" rel="noopener noreferrer" className="mt-2 block font-semibold text-cyan">
                        Message on WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {messages.length > 0 && (
              <div className="flex gap-2 overflow-x-auto px-4 pb-2 text-xs">
                <a href={profile.contact.resume} download className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-cyan/20 px-3 text-snow/85 hover:text-cyan">
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Resume
                </a>
                <a href={whatsappLink(profile.hireOptions[0].message)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-cyan/20 px-3 text-snow/85 hover:text-cyan">
                  <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" /> Hire me
                </a>
                <a href={whatsappLink(profile.hireOptions[2].message)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-cyan/20 px-3 text-snow/85 hover:text-cyan">
                  <Rocket className="h-3.5 w-3.5" aria-hidden="true" /> Start a project
                </a>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 border-t border-cyan/15 p-3"
            >
              <label htmlFor="chat-input" className="sr-only">Your question</label>
              <input
                id="chat-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX))}
                placeholder="Ask about experience, skills, services…"
                className="min-h-11 flex-1 rounded-full border border-cyan/20 bg-bg/60 px-4 text-sm text-snow placeholder:text-mist focus:border-cyan/60 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={loading || !input.trim()}
                className="btn btn-primary flex h-11 w-11 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-40"
              >
                <SendHorizontal className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Dot({ d = 0 }: { d?: number }) {
  return (
    <motion.span
      className="inline-block h-1.5 w-1.5 rounded-full bg-cyan"
      animate={{ opacity: [0.2, 1, 0.2] }}
      transition={{ duration: 1, repeat: Infinity, delay: d }}
    />
  );
}
