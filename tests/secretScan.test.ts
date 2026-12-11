// Scans the built browser bundle for anything that belongs only on the server.
// Runs after `next build`; skipped when there is no build.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const STATIC = join(__dirname, "..", ".next", "static");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });

describe.skipIf(!existsSync(STATIC))("client bundle secret scan", () => {
  it("contains no AI secrets or provider endpoints", () => {
    const all = files(STATIC).filter((f) => /\.(js|css|html|json)$/.test(f));
    expect(all.length).toBeGreaterThan(0);
    for (const f of all) {
      const src = readFileSync(f, "utf8");
      for (const needle of ["HF_TOKEN", "GROQ_API_KEY", "router.huggingface.co", "api.groq.com", "hf_"]) {
        if (needle === "hf_") expect(src, f).not.toMatch(/\bhf_[A-Za-z0-9]{30,}/);
        else expect(src.includes(needle), `${needle} in ${f}`).toBe(false);
      }
    }
  });
});
