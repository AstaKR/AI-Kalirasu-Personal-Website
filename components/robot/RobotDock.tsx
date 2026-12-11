import { Bot, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  /** The visitor chose to hide the robot. */
  hidden: boolean;
  /** The chat panel covers this corner, so the robot steps out of view (but stays loaded). */
  chatOpen: boolean;
  phone: boolean;
  /** After a hide/show click, put keyboard focus on the toggle that replaced the clicked one. */
  focusToggle?: boolean;
  onOpen: () => void;
  onHide: () => void;
  onShow: () => void;
  /** The 3D scene. */
  children: ReactNode;
};

export const DOCK_SIZE = { desktop: { w: 200, h: 170 }, phone: { w: 120, h: 104 } };

/** The robot's spot just above the "Ask AI" button, with its open-chat and hide controls. */
export default function RobotDock({ hidden, chatOpen, phone, focusToggle = false, onOpen, onHide, onShow, children }: Props) {
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (focusToggle) toggle.current?.focus();
  }, [hidden, focusToggle]);
  if (hidden) {
    return (
      <button
        type="button"
        ref={toggle}
        aria-label="Show robot"
        title="Show robot"
        onClick={onShow}
        hidden={chatOpen}
        className="glass fixed bottom-[84px] right-5 z-40 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-cyan-200 transition hover:text-white"
      >
        <Bot className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }
  const size = phone ? DOCK_SIZE.phone : DOCK_SIZE.desktop;
  return (
    <div
      hidden={chatOpen}
      className="pointer-events-none fixed bottom-[76px] right-1 z-40 sm:right-3"
      style={{ width: size.w, height: size.h }}
    >
      {/* The scene is decoration; the button over it is what keyboards and screen readers use. */}
      <div aria-hidden="true" className="absolute inset-0">
        {children}
      </div>
      <button
        type="button"
        aria-label="Open the AI chat"
        onClick={onOpen}
        className="group pointer-events-auto absolute bottom-0 left-1/2 h-[85%] w-1/2 -translate-x-1/2 cursor-pointer rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
      >
        <span className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0A142E]/90 px-2.5 py-1 text-xs font-semibold text-cyan-100 opacity-0 shadow-lg ring-1 ring-cyan-400/40 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          Ask me
        </span>
      </button>
      <button
        type="button"
        ref={toggle}
        aria-label="Hide robot"
        title="Hide robot"
        onClick={onHide}
        className="pointer-events-auto absolute right-0 top-0 grid h-9 w-9 sm:right-1 sm:top-1 sm:h-7 sm:w-7 cursor-pointer place-items-center rounded-full bg-[#0A142E]/80 text-slate-300 opacity-60 ring-1 ring-white/15 transition hover:text-white hover:opacity-100 focus-visible:opacity-100"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
