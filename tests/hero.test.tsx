import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Hero from "@/components/sections/Hero";
import { profile } from "@/lib/profile";

const css = readFileSync(join(__dirname, "..", "app", "globals.css"), "utf8");
const out = renderToStaticMarkup(<Hero />);
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
const text = (s: string) => decode(s.replace(/<[^>]+>/g, "")).replace(/\u00a0/g, " ").replace(/\s+/g, " ");

describe("Hero server markup", () => {
  it("has exactly one h1, the approved copy and the three actions", () => {
    expect(out.match(/<h1[\s>]/g)?.length).toBe(1);
    expect(text(out)).toContain("I Build Technology That Keeps Businesses Moving.");
    for (const f of ["IT Leadership", "Healthcare Technology", "Enterprise Infrastructure", "AI & Software"]) expect(text(out)).toContain(f);
    expect(out).toContain('href="#projects"');
    expect(out).toMatch(new RegExp(`href="${profile.contact.resume}"[^>]*download|download[^>]*href="${profile.contact.resume}"`));
    expect(out).toContain("Ask AI Kalirasu");
    expect(out).toContain("Explore My Work");
    expect(out).toContain("Download Resume");
  });

  it("keeps the verified badges, intro sentence and availability line", () => {
    for (const t of ["14 hospital branches", "Sophos firewall + VPN", "Synology NAS backup", "Open to full-time, part-time and freelance work"]) {
      expect(out).toContain(t);
    }
    expect(out).toContain("I lead technology operations and build practical digital solutions for healthcare, retail and growing businesses.");
  });

  it("never hides anything with inline styles (hidden states come only from html[data-intro=pending] CSS)", () => {
    expect(out).not.toMatch(/style="[^"]*opacity:\s*0(?![.\d])/);
  });

  it("loads the portrait as the high-priority image", () => {
    expect(out.toLowerCase()).toMatch(/fetchpriority="high"/);
  });
});

describe("Hero intro CSS", () => {
  it("only hides intro elements under html[data-intro=pending], with a >= 4 s failsafe", () => {
    expect(css).toContain('html[data-intro="pending"]');
    expect(css).toMatch(/@keyframes hero-failsafe/);
    const delay = css.match(/hero-failsafe[^;]*?\s(\d+(?:\.\d+)?)s\s+forwards/);
    expect(delay).not.toBeNull();
    expect(Number(delay![1])).toBeGreaterThanOrEqual(4);
  });
});

describe("hero name text", () => {
  it("names Kalirasu K above the headline for crawlers and copy-paste", () => {
    expect(text(out)).toContain("Kalirasu K · IT Manager & Founder");
    const h1 = text(out.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1]).trim();
    expect(h1).toBe("I Build Technology That Keeps Businesses Moving.");
  });
});

describe("failsafe coverage", () => {
  it("also reveals the letters and the buttons GSAP hides individually", () => {
    const block = css.slice(css.indexOf('html[data-intro="pending"] [data-hero-step]'));
    expect(block).toMatch(/\.hero-letter/);
    expect(block).toMatch(/\[data-hero-step="ctas"\] \.btn/);
  });
});
