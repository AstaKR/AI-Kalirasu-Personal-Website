// Picks the reply language from the visitor's question. Pure.

const TAMIL = /[஀-௿]/u;
const LETTER = /[\p{L}஀-௿]/u;

/** "ta" when at least 30% of the letters are Tamil script; Tanglish (Tamil in Latin letters) stays "en". */
export function detectLanguage(text: string): "ta" | "en" {
  let letters = 0;
  let tamil = 0;
  for (const ch of text) {
    if (!LETTER.test(ch)) continue;
    letters++;
    if (TAMIL.test(ch)) tamil++;
  }
  return letters > 0 && tamil / letters >= 0.3 ? "ta" : "en";
}
