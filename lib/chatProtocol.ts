// Shared by the chat API and the browser. No secrets here.

/** Appended (after "\n\n") when an answer breaks off mid-stream. A symbol that never appears in answers. */
export const INTERRUPTED_MARKER = "␞";
export const INTERRUPTED_TEXT = "(The AI was interrupted. Please try again.)";
