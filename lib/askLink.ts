/** Links from light pages (no chat) to the home page with a question for the AI. */
export const ASK_PARAM = "ask";
const MAX = 300;

export function askHref(question: string) {
  return `/?${ASK_PARAM}=${encodeURIComponent(question.slice(0, MAX))}`;
}

/** The question in a page address, or undefined. Trimmed and capped. */
export function askFromSearch(search: string): string | undefined {
  const q = new URLSearchParams(search).get(ASK_PARAM)?.trim();
  return q ? q.slice(0, MAX) : undefined;
}
