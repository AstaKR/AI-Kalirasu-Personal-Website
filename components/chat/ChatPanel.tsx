"use client";

import { motion } from "framer-motion";
import { BriefcaseBusiness, FileDown, Mail, MessageCircle, RotateCcw, Rocket, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { emailLink, profile, whatsappLink } from "@/lib/profile";
import type { Msg, Status } from "./chatState";
import { suggestionGroups } from "./suggestions";
import ProjectEnquiry from "./ProjectEnquiry";
import { plainText } from "@/lib/plainText";

const MAX = 1000;
const chip =
  "inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-cyan/20 px-3 text-snow/85 hover:text-cyan";

type Props = {
  messages: Msg[];
  status: Status;
  onSend: (text: string) => void;
  onRetry: () => void;
  /** Words being heard by the mic, shown in the input while listening. */
  draft?: string;
  /** Told when the "Start a project" form opens or closes, so the chat can make room for it. */
  onEnquiring?: (open: boolean) => void;
};

/** The chat's body: messages, suggestions, quick actions and the input. No network or storage here. */
export default function ChatPanel({ messages, status, onSend, onRetry, draft, onEnquiring }: Props) {
  const [input, setInput] = useState("");
  const [enquiring, setEnquiringState] = useState(false);
  const setEnquiring = (v: boolean) => {
    setEnquiringState(v);
    onEnquiring?.(v);
  };
  // Closing the chat with the form open must not leave the fox shrunk next time.
  const enquiringRef = useRef(onEnquiring);
  useEffect(() => {
    enquiringRef.current = onEnquiring;
  });
  useEffect(() => () => enquiringRef.current?.(false), []);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const busy = status === "loading" || status === "streaming";

  useEffect(() => inputRef.current?.focus(), []);
  // Follow the conversation; an empty chat stays at the top so the first suggestions are visible.
  useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    else if (listRef.current) listRef.current.scrollTop = 0;
  }, [messages]);

  const submit = (text: string) => {
    if (!text.trim()) return;
    onSend(text);
    setInput("");
  };

  return (
    <>
      <div ref={listRef} hidden={enquiring} className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-4">
            <p className="text-snow/85">
              Ask anything about Kalirasu&apos;s experience, projects, skills, services or availability, in English or Tamil.
            </p>
            {suggestionGroups.map((g) => (
              <div key={g.label}>
                <p className="mb-2 text-xs text-mist">{g.label}</p>
                <div className="flex flex-wrap gap-2">
                  {g.questions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => submit(q)}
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
              className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 leading-relaxed ${
                m.role === "user"
                  ? "bg-gradient-to-b from-[#2b8cff] to-[#1260d6] text-white"
                  : m.error
                    ? "border border-amber-400/30 bg-amber-400/10 text-amber-100"
                    : "border border-cyan/10 bg-white/5 text-snow/90"
              }`}
            >
              {(m.role === "assistant" ? plainText(m.content) : m.content) || (
                <span className="inline-flex gap-1" role="status" aria-label="AI is typing">
                  <Dot />
                  <Dot d={0.15} />
                  <Dot d={0.3} />
                </span>
              )}
              {m.error && (
                <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-semibold text-cyan">
                  {i === messages.length - 1 && (
                    <button type="button" onClick={onRetry} className="inline-flex min-h-9 cursor-pointer items-center gap-1">
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  )}
                  <a
                    href={whatsappLink("Hi Kalirasu, I saw your website.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> WhatsApp
                  </a>
                  <a href={emailLink("Question from your website")} className="inline-flex min-h-9 items-center gap-1">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Email
                  </a>
                </span>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {enquiring && <ProjectEnquiry onClose={() => setEnquiring(false)} />}

      {!enquiring && (
        <div className="flex gap-2 overflow-x-auto px-4 py-2 text-xs">
          <a href={profile.contact.resume} download className={chip}>
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Resume
          </a>
          <a href={whatsappLink(profile.hireOptions[0].message)} target="_blank" rel="noopener noreferrer" className={chip}>
            <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" /> Hire me
          </a>
          <button type="button" aria-expanded={enquiring} onClick={() => setEnquiring(true)} className={chip}>
            <Rocket className="h-3.5 w-3.5" aria-hidden="true" /> Start a project
          </button>
        </div>
      )}

      <form
        hidden={enquiring}
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
        className="flex items-center gap-2 border-t border-cyan/15 p-3"
      >
        <label htmlFor="chat-input" className="sr-only">
          Your question
        </label>
        <input
          id="chat-input"
          ref={inputRef}
          value={draft ?? input}
          onChange={(e) => setInput(e.target.value.slice(0, MAX))}
          placeholder="Ask in English or தமிழ்…"
          className="min-h-11 flex-1 rounded-full border border-cyan/20 bg-bg/60 px-4 text-sm text-snow placeholder:text-mist focus:border-cyan/60 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={busy || !input.trim()}
          className="btn btn-primary flex h-11 w-11 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SendHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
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
