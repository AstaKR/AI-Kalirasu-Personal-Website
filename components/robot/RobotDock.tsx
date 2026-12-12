import { Bot, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  /** The visitor chose to hide the robot. */
  hidden: boolean;
  /** The chat panel covers this corner, so the robot steps out of view (but stays loaded). */
  chatOpen: boolean;
  /** After a hide/show click, put keyboard focus on the toggle that replaced the clicked one. */
  focusToggle?: boolean;
  onHide: () => void;
  onShow: () => void;
  /** The 3D scene. */
  children: ReactNode;
};

export const DOCK_SIZE = { w: 200, h: 170 };

/** The robot's corner spot (wide screens only), with its hide and show controls. */
export default function RobotDock({ hidden, chatOpen, focusToggle = false, onHide, onShow, children }: Props) {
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
        className="glass fixed bottom-5 right-5 z-40 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-cyan-200 transition hover:text-white"
      >
        <Bot className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }
  return (
    <div
      hidden={chatOpen}
      className="pointer-events-none fixed bottom-3 right-4 z-40"
      style={{ width: DOCK_SIZE.w, height: DOCK_SIZE.h }}
    >
      {/* The scene is decoration only; the chat is opened from the header button. */}
      <div aria-hidden="true" className="absolute inset-0">
        {children}
      </div>
      <button
        type="button"
        ref={toggle}
        aria-label="Hide robot"
        title="Hide robot"
        onClick={onHide}
        className="pointer-events-auto absolute right-1 top-1 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-[#16112E]/80 text-slate-300 opacity-60 ring-1 ring-white/15 transition hover:text-white hover:opacity-100 focus-visible:opacity-100"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
