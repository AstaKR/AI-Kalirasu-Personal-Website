/**
 * The floating chat button. Phones: the only way into the chat. Wider screens: the header's
 * "Ask AI Kalirasu" button is the entry point, so this appears only as "Close" while the chat is open.
 */
export function launcherClasses(open: boolean) {
  const base = "btn btn-primary fixed bottom-5 right-5 z-50 flex h-14 cursor-pointer items-center gap-2 rounded-full px-5 font-display font-semibold";
  return open ? base : `${base} sm:hidden`;
}

type Focusable = { isConnected: boolean; getClientRects(): ArrayLike<unknown>; focus(): void };
const canFocus = (el: Focusable | null | undefined): el is Focusable => !!el && el.isConnected && el.getClientRects().length > 0;

/** After the chat closes, put keyboard focus back on what opened it, else on the visible fallback. */
export function restoreFocus(opener: Focusable | null | undefined, fallback: Focusable | null | undefined) {
  const target = canFocus(opener) ? opener : canFocus(fallback) ? fallback : null;
  target?.focus();
  return !!target;
}
