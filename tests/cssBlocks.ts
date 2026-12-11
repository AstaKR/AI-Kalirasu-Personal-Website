import { readFileSync } from "node:fs";
import { join } from "node:path";

export const css = readFileSync(join(__dirname, "..", "app", "globals.css"), "utf8");

/** For every occurrence of `needle`, the chain of enclosing at-rule preludes (outermost first). */
export function enclosingAtRules(source: string, needle: string): string[][] {
  const out: string[][] = [];
  let from = 0;
  for (;;) {
    const at = source.indexOf(needle, from);
    if (at < 0) return out;
    from = at + needle.length;
    const stack: { start: number }[] = [];
    for (let i = 0; i < at; i++) {
      if (source[i] === "{") stack.push({ start: i });
      else if (source[i] === "}") stack.pop();
    }
    out.push(
      stack
        .map(({ start }) => {
          const prev = Math.max(source.lastIndexOf("}", start - 1), source.lastIndexOf("{", start - 1), source.lastIndexOf(";", start - 1));
          return source.slice(prev + 1, start).trim();
        })
        .filter((p) => p.startsWith("@")),
    );
  }
}
