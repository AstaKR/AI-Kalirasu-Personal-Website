"use client";

import { INTERRUPTED_TEXT } from "@/lib/chatProtocol";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  chatReducer,
  initialChat,
  isBusy,
  loadHistory,
  persistable,
  readStream,
  saveHistory,
  toHistory,
  type Action,
  type State,
} from "./chatState";

const MAX = 1000;
const session = (): Storage | undefined => {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
};

/** Conversation state + the /api/chat request. One conversation per browser tab. */
export function useChat(endpoint = "/api/chat") {
  const [state, setState] = useState<State>(initialChat);
  const ref = useRef(state);
  const ctrl = useRef<AbortController | null>(null);
  const gen = useRef(0);
  const hydrated = useRef(false);

  const apply = useCallback((a: Action) => {
    ref.current = chatReducer(ref.current, a);
    setState(ref.current);
  }, []);

  // Declared before the load effect so the first (empty) render never overwrites saved history.
  useEffect(() => {
    const s = session();
    if (hydrated.current && s) saveHistory(s, persistable(state));
  }, [state]);

  useEffect(() => {
    const s = session();
    const msgs = s ? loadHistory(s) : [];
    if (msgs.length) apply({ type: "load", messages: msgs });
    hydrated.current = true;
    return () => {
      // gen is a request counter, not a DOM node: reading its latest value here is intended.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      gen.current++;
      ctrl.current?.abort();
    };
  }, [apply]);

  const sendRef = useRef<(text: string) => void>(() => {});

  const run = useCallback(async () => {
    const id = ++gen.current;
    const controller = new AbortController();
    ctrl.current = controller;
    const live = () => id === gen.current;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: toHistory(ref.current.messages) }),
        signal: controller.signal,
      });
      if (!live()) return;
      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "");
        if (live()) apply({ type: "fail", text: text || "The AI is busy right now. Please try again." });
      } else {
        let answer = "";
        const { interrupted } = await readStream(res.body, (d) => {
          if (!live()) return;
          answer += d;
          apply({ type: "delta", text: d });
        });
        if (!live()) return;
        if (interrupted) apply({ type: "fail", text: answer.trim() ? `${answer.trimEnd()}\n\n${INTERRUPTED_TEXT}` : INTERRUPTED_TEXT });
        else if (!answer.trim()) apply({ type: "fail", text: "The AI didn't send an answer. Please try again." });
        else apply({ type: "done" });
      }
    } catch {
      if (!live() || controller.signal.aborted) return;
      apply({ type: "fail", text: "Connection problem. Please try again." });
    }
    if (!live()) return;
    const next = ref.current.queued;
    if (next) {
      apply({ type: "dequeue" });
      sendRef.current(next);
    }
  }, [apply, endpoint]);

  const send = useCallback(
    (text: string) => {
      const content = text.trim().slice(0, MAX);
      if (!content) return;
      const busy = isBusy(ref.current);
      apply({ type: "send", text: content });
      if (!busy) void run();
    },
    [apply, run],
  );
  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  const retry = useCallback(() => {
    if (ref.current.status !== "error") return;
    apply({ type: "retry" });
    void run();
  }, [apply, run]);
  const reset = useCallback(() => {
    gen.current++;
    ctrl.current?.abort();
    apply({ type: "reset" });
  }, [apply]);

  return { messages: state.messages, status: state.status, send, retry, reset };
}
