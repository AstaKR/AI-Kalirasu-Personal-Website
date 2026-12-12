"use client";

import { ASK_PARAM, askFromSearch } from "@/lib/askLink";
import { lockScroll, unlockScroll } from "@/components/motion/engine/scroll";
import { syncLock } from "@/lib/motion";
import type { TwinBridge } from "@/components/twin/useTwin";
import { Bot, SquarePen, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import ChatPanel from "./ChatPanel";
import { useChat } from "./useChat";
import PageRobot from "@/components/robot/PageRobot";
import { launcherClasses, restoreFocus } from "./launcher";
import { useActiveSection } from "@/components/nav";
import { CHAT_SECTIONS } from "@/lib/chatSections";

const SECTION_IDS = Object.keys(CHAT_SECTIONS);

// The digital twin loads only when the panel opens.
const TwinDock = dynamic(() => import("@/components/twin/TwinDock"), {
  ssr: false,
  loading: () => <div className="h-24 border-b border-cyan/15" aria-hidden="true" />,
});

const PHONE = "(max-width: 639px)";
const subscribePhone = (cb: () => void) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const isPhone = () => window.matchMedia(PHONE).matches;

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [enquiring, setEnquiring] = useState(false);
  // What had keyboard focus when the chat opened, and the floating button (focus fallback).
  const opener = useRef<Element | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const remember = useCallback(() => {
    opener.current = document.activeElement;
  }, []);
  const twin = useRef<TwinBridge | null>(null);
  const [draft, setDraft] = useState("");
  const onBridge = useCallback((b: TwinBridge | null) => {
    twin.current = b;
  }, []);
  const compact = useSyncExternalStore(subscribePhone, isPhone, () => false);
  const section = useActiveSection(SECTION_IDS);
  const { messages, status, send, retry, reset } = useChat("/api/chat", {
    voice: () => twin.current?.voiceOn() ?? false,
    section: () => section,
    onDelta: (d) => twin.current?.onDelta(d),
    onSettled: (ok, failText) => twin.current?.onSettled(ok, failText),
  });
  // A new question, a retry or a new chat stops the twin mid-sentence first.
  const ask = useCallback(
    (q: string) => {
      twin.current?.restart();
      send(q);
    },
    [send],
  );
  const again = () => {
    twin.current?.restart();
    retry();
  };
  const fresh = () => {
    twin.current?.stopSpeech();
    reset();
  };

  // "Ask the AI" buttons across the page open the chat with a question. A question that
  // arrives while an answer is still streaming waits its turn.
  useEffect(() => {
    const handler = (e: Event) => {
      remember();
      setOpen(true);
      const q = (e as CustomEvent<{ question?: string }>).detail?.question;
      if (q) ask(q);
    };
    window.addEventListener("open-chat", handler);
    return () => window.removeEventListener("open-chat", handler);
  }, [ask, remember]);

  // A service page links here with ?ask=…: open the chat with that question once, then tidy the address.
  useEffect(() => {
    const q = askFromSearch(window.location.search);
    if (!q) return;
    const url = new URL(window.location.href);
    url.searchParams.delete(ASK_PARAM);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    window.dispatchEvent(new CustomEvent("open-chat", { detail: { question: q } }));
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

  // Closing the chat gives keyboard focus back to what opened it (the header button on wide
  // screens, where the floating button is hidden), so keyboard users keep their place.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) restoreFocus(opener.current as HTMLElement | null, launcher.current);
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    // If the twin is talking, Escape stops it first; otherwise Escape closes the panel.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (twin.current?.escape() === "stopSpeech") return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <PageRobot chatOpen={open} />
      <button
        // Starts with the visible text ("Ask AI" / "Close") so voice-control users can say it (WCAG 2.5.3).
        aria-label={open ? "Close AI chat" : "Ask AI Kalirasu"}
        aria-expanded={open}
        ref={launcher}
        onClick={() => {
          if (!open) remember();
          setOpen((o) => !o);
        }}
        className={`${launcherClasses(open)} anim-pop-in`}
      >
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Bot className="h-6 w-6" aria-hidden="true" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask AI"}</span>
      </button>

      {open && (
          <div
            role="dialog"
            aria-label="Chat with Kalirasu's AI assistant"
            data-lenis-prevent
            className="anim-panel-in glass fixed bottom-24 left-3 right-3 z-50 flex max-h-[86svh] flex-col overflow-hidden rounded-3xl !bg-[#16112E]/95 sm:left-auto sm:right-5 sm:w-[410px]"
          >
            <div className="flex items-center gap-3 border-b border-cyan/15 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-display font-semibold text-snow">Ask AI Kalirasu</p>
                <p className="text-xs text-mist">Answers from his real experience</p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={fresh}
                  aria-label="Start a new chat"
                  className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-cyan/20 px-3 text-xs text-snow/85 hover:text-cyan"
                >
                  <SquarePen className="h-3.5 w-3.5" aria-hidden="true" /> New chat
                </button>
              )}
            </div>
            <TwinDock onBridge={onBridge} onHeard={ask} onInterim={setDraft} compact={compact || messages.length > 0 || enquiring} />
            <ChatPanel
              messages={messages}
              status={status}
              onSend={ask}
              onRetry={again}
              draft={draft || undefined}
              onEnquiring={setEnquiring}
            />
          </div>
        )}
    </>
  );
}
