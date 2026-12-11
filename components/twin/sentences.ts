// Turns a streaming answer into short sentences the browser voice can speak one by one.
// Short utterances matter: Chrome cuts off speech that runs longer than about 15 seconds.

import { plainText } from "@/lib/plainText";

const MAX = 180;
// A sentence ends at . ? ! । followed by whitespace, or at a line break.
const END = /([.?!।])(?=\s)|\n/;
const BULLET = /^\s*(?:[-•*]|\d+\.)\s+/;

function clean(s: string): string {
  return plainText(s).replace(BULLET, "").replace(/\s+/g, " ").trim();
}

function splitLong(s: string): string[] {
  const out: string[] = [];
  let rest = s;
  while (rest.length > MAX) {
    const comma = rest.lastIndexOf(",", MAX - 1);
    const space = rest.lastIndexOf(" ", MAX);
    const cut = comma > MAX / 3 ? comma + 1 : space > 0 ? space : MAX;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  return out;
}

export function createSentenceQueue() {
  let buf = "";
  const take = (raw: string): string[] => {
    const s = clean(raw);
    return s && !/^\d+\.?$/.test(s) ? splitLong(s) : [];
  };
  return {
    push(delta: string): string[] {
      buf += delta;
      const out: string[] = [];
      let m: RegExpExecArray | null;
      while ((m = END.exec(buf))) {
        const end = m.index + m[0].length;
        out.push(...take(buf.slice(0, end)));
        buf = buf.slice(end);
      }
      return out;
    },
    flush(): string[] {
      const out = take(buf);
      buf = "";
      return out;
    },
  };
}
