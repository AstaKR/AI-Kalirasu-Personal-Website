"use client";

import { SendHorizontal, Sparkles } from "lucide-react";
import { useState } from "react";
import { openChat } from "@/components/nav";

/** The question box and starter chips in the "Ask AI Kalirasu" panel: the only interactive part of it. */
export default function AskControls({ chips }: { chips: string[] }) {
  const [q, setQ] = useState("");
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          openChat(q.trim() || undefined);
          setQ("");
        }}
        className="relative mt-4 flex w-full max-w-md items-center gap-2 rounded-full border border-cyan/60 bg-bg/70 py-1.5 pl-4 pr-1.5 shadow-[0_0_30px_-8px_#19B6FF] focus-within:border-cyan"
      >
        <Sparkles className="h-5 w-5 shrink-0 text-cyan" aria-hidden="true" />
        <label htmlFor="ask-inline" className="sr-only">Ask the AI a question about Kalirasu</label>
        <input
          id="ask-inline"
          value={q}
          onChange={(e) => setQ(e.target.value.slice(0, 1000))}
          placeholder="Ask me anything…"
          className="min-h-10 flex-1 bg-transparent text-sm text-snow placeholder:text-mist focus:outline-none"
        />
        <button type="submit" aria-label="Send question" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-cyan hover:bg-cyan/10">
          <SendHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
      <div className="relative mt-3 flex flex-wrap justify-center gap-2">
        {chips.map((c) => (
          <button key={c} onClick={() => openChat(c)} className="min-h-11 cursor-pointer rounded-full border border-cyan/25 px-4 text-xs text-snow/85 hover:border-cyan/60 hover:text-cyan">
            {c}
          </button>
        ))}
      </div>
    </>
  );
}
