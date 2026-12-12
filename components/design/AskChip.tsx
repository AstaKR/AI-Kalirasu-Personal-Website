"use client";

import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { openChat } from "@/components/nav";

/** A small "Ask AI about this" control. Opens the chat with the question already sent. */
export function AskChip({ question, label, className = "", children }: { question: string; label: string; className?: string; children?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => openChat(question)}
      aria-label={label}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-cyan transition-colors hover:bg-cyan/10 hover:text-snow ${className}`}
    >
      {children ?? (
        <>
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Ask AI
        </>
      )}
    </button>
  );
}
