// The AI is told to answer in plain text, but models sometimes add markdown anyway. This removes
// it before an answer is shown or spoken. Safe on half-streamed text: a lone "**" is dropped too.
export function plainText(s: string): string {
  return s
    .replace(/\*\*|__/g, "")
    .replace(/^[ \t]*#{1,6}[ \t]+/gm, "")
    .replace(/^([ \t]*)\*[ \t]+/gm, "$1• ")
    .replace(/`/g, "");
}
