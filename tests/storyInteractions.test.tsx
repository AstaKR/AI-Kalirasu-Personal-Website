import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SkillObjects } from "@/components/sections/SkillObjects";
import { Services } from "@/components/sections/Cards";
import { Contact } from "@/components/sections/Hire";
import { emailLink, profile, whatsappLink } from "@/lib/profile";
import { css, enclosingAtRules } from "./cssBlocks";

const dec = (s: string) => s.replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

describe("skill objects", () => {
  const out = dec(renderToStaticMarkup(<SkillObjects items={profile.expertise} />));

  it("renders six pressable skills, the first selected", () => {
    const btns = out.match(/<button[^>]*aria-pressed="[^"]*"[^>]*>/g) ?? [];
    expect(btns).toHaveLength(6);
    expect(btns.filter((b) => b.includes('aria-pressed="true"'))).toHaveLength(1);
    expect(btns[0]).toContain('aria-pressed="true"');
  });

  it("keeps every description and tag in the HTML", () => {
    for (const e of profile.expertise) {
      expect(out).toContain(e.description);
      for (const t of e.tags) expect(out).toContain(t);
    }
  });

  it("tilts only for fine pointers that allow motion", () => {
    const blocks = enclosingAtRules(css, "[data-tilt]:hover");
    expect(blocks.length).toBeGreaterThan(0);
    blocks.forEach((b) => {
      const all = b.join(" ");
      expect(all).toContain("hover: hover");
      expect(all).toContain("pointer: fine");
      expect(all).toContain("no-preference");
    });
  });

  it("shows every skill detail without JavaScript", () => {
    expect(readFileSync("app/layout.tsx", "utf8")).toContain("[data-skill-detail][hidden]{display:block!important}");
  });
});

describe("services panels", () => {
  const out = dec(renderToStaticMarkup(Services()));
  it("keeps the copy and the WhatsApp enquiry for each service", () => {
    for (const s of profile.services) {
      expect(out).toContain(s.title);
      expect(out).toContain(s.description);
      expect(out).toContain(`href="${whatsappLink(`Hi Kalirasu, I saw your website. I need help with: ${s.title}.`)}"`);
    }
    // glass-tile is already a HoverGlow target; service-panel drives the orb hover/focus glow.
    expect((out.match(/class="glass glass-tile service-panel/g) ?? []).length).toBe(6);
  });
});

describe("contact links", () => {
  const out = dec(renderToStaticMarkup(Contact()));
  it("uses exact, working targets", () => {
    expect(out).toContain('href="tel:+918870146788"');
    expect(out).toContain(`href="${whatsappLink("Hi Kalirasu, I saw your website.")}"`);
    expect(out).toContain(`href="${emailLink("Hello from your website")}"`);
    expect(emailLink("Hello from your website")).toMatch(/^mailto:astakr108@gmail\.com\?subject=.*&body=/);
    expect(out).toContain(`href="${profile.contact.resume}"`);
    expect(existsSync(`public${profile.contact.resume}`)).toBe(true);
  });
});

describe("skill grid fits its panel", () => {
  it("uses two columns until the panel itself has room for three", () => {
    const out = renderToStaticMarkup(<SkillObjects items={profile.expertise} />);
    expect(out).toContain('class="@container');
    expect(out).toContain("grid-cols-2 gap-3 @[22rem]:grid-cols-3");
    expect(out).not.toContain("sm:grid-cols-3");
  });
});
