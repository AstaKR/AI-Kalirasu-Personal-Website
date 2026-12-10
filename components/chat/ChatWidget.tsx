"use client";

import { lockScroll, unlockScroll } from "@/components/motion/engine/scroll";
import { syncLock } from "@/lib/motion";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, SquarePen, X } from "lucide-react";
import { useEffect, useState } from "react";
import ChatPanel from "./ChatPanel";
import { useChat } from "./useChat";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const { messages, status, send, retry, reset } = useChat();

  // "Ask the AI" buttons across the page open the chat with a question. A question that
  // arrives while an answer is still streaming waits its turn.
  useEffect(() => {
    const handler = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<{ question?: string }>).detail?.question;
      if (q) send(q);
    };
    window.addEventListener("open-chat", handler);
    return () => window.removeEventListener("open-chat", handler);
  }, [send]);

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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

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
            aria-label="Chat with Kalirasu's AI twin"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            data-lenis-prevent
            className="glass fixed bottom-24 left-3 right-3 z-50 flex max-h-[74svh] flex-col overflow-hidden rounded-3xl !bg-[#0A142E]/95 sm:left-auto sm:right-5 sm:w-[410px]"
          >
            <div className="flex items-center gap-3 border-b border-cyan/15 px-5 py-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-snow to-blue shadow-[0_0_20px_-2px_#19B6FF]">
                <Bot className="h-6 w-6 text-bg" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-semibold text-snow">Talk to Kalirasu&apos;s AI twin</p>
                <p className="text-xs text-mist">Answers from my real experience</p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Start a new chat"
                  className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-cyan/20 px-3 text-xs text-snow/85 hover:text-cyan"
                >
                  <SquarePen className="h-3.5 w-3.5" aria-hidden="true" /> New chat
                </button>
              )}
            </div>
            <ChatPanel messages={messages} status={status} onSend={send} onRetry={retry} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
