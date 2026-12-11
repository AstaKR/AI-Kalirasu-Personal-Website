import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SOCIALS, socialKnowledge, socialLinks } from "../lib/social";
import { SocialLinks } from "../components/SocialLinks";
import { personJsonLd } from "../lib/jsonld";

const all = {
  SOCIAL_LINKEDIN_URL: "https://www.linkedin.com/in/kalirasu",
  SOCIAL_INSTAGRAM_URL: "https://www.instagram.com/kalirasu",
  SOCIAL_FACEBOOK_URL: "https://www.facebook.com/kalirasu",
  SOCIAL_YOUTUBE_URL: "https://www.youtube.com/@kalirasu",
};

describe("social links come from settings", () => {
  it("knows the four profiles and their setting names", () => {
    expect(SOCIALS.map((s) => [s.label, s.env])).toEqual([
      ["LinkedIn", "SOCIAL_LINKEDIN_URL"],
      ["Instagram", "SOCIAL_INSTAGRAM_URL"],
      ["Facebook", "SOCIAL_FACEBOOK_URL"],
      ["YouTube", "SOCIAL_YOUTUBE_URL"],
    ]);
  });

  it("shows nothing until a link is set", () => {
    expect(socialLinks({})).toEqual([]);
    expect(socialLinks({ SOCIAL_LINKEDIN_URL: "  " })).toEqual([]);
  });

  it("returns set links in a fixed order", () => {
    expect(socialLinks(all).map((s) => s.id)).toEqual(["linkedin", "instagram", "facebook", "youtube"]);
    expect(socialLinks({ SOCIAL_YOUTUBE_URL: all.SOCIAL_YOUTUBE_URL })).toEqual([
      { id: "youtube", label: "YouTube", url: "https://www.youtube.com/@kalirasu" },
    ]);
  });

  it("accepts links pasted without https:// and upgrades http", () => {
    expect(socialLinks({ SOCIAL_LINKEDIN_URL: "linkedin.com/in/kalirasu" })[0].url).toBe("https://linkedin.com/in/kalirasu");
    expect(socialLinks({ SOCIAL_FACEBOOK_URL: "http://facebook.com/kalirasu" })[0].url).toBe("https://facebook.com/kalirasu");
    expect(socialLinks({ SOCIAL_YOUTUBE_URL: "https://youtu.be/abc" })[0].url).toBe("https://youtu.be/abc");
    expect(socialLinks({ SOCIAL_INSTAGRAM_URL: "https://m.instagram.com/kalirasu" })[0].url).toBe("https://m.instagram.com/kalirasu");
  });

  it("ignores a link to the wrong site or a bad value, so a typo can't send visitors elsewhere", () => {
    expect(socialLinks({ SOCIAL_LINKEDIN_URL: "https://evil.com/linkedin.com" })).toEqual([]);
    expect(socialLinks({ SOCIAL_LINKEDIN_URL: "https://notlinkedin.com/in/x" })).toEqual([]);
    expect(socialLinks({ SOCIAL_FACEBOOK_URL: "javascript:alert(1)" })).toEqual([]);
    expect(socialLinks({ SOCIAL_YOUTUBE_URL: "https://www.instagram.com/x" })).toEqual([]);
    expect(socialLinks({ SOCIAL_INSTAGRAM_URL: "not a url" })).toEqual([]);
  });
});

describe("where the links appear", () => {
  it("footer icons open in a new tab with clear names", () => {
    const html = renderToStaticMarkup(<SocialLinks links={socialLinks(all)} />);
    for (const l of ["LinkedIn", "Instagram", "Facebook", "YouTube"]) {
      expect(html).toContain(`aria-label="Kalirasu on ${l} (opens in a new tab)"`);
    }
    expect(html).toContain('href="https://www.linkedin.com/in/kalirasu"');
    expect(html.match(/rel="noopener noreferrer me"/g)).toHaveLength(4);
  });

  it("renders nothing when no links are set", () => {
    expect(renderToStaticMarkup(<SocialLinks links={[]} />)).toBe("");
  });

  it("Google's profile data lists them as official profiles", () => {
    const ld = personJsonLd("https://x.test", socialLinks(all));
    expect(ld.sameAs).toEqual(["https://www.levelupsystems.in", ...Object.values(all)]);
    expect(personJsonLd("https://x.test").sameAs).toEqual(["https://www.levelupsystems.in"]);
  });

  it("the AI can give the links, and only the ones set", () => {
    expect(socialKnowledge(socialLinks(all))).toBe(
      "Social profiles: LinkedIn https://www.linkedin.com/in/kalirasu; Instagram https://www.instagram.com/kalirasu; Facebook https://www.facebook.com/kalirasu; YouTube https://www.youtube.com/@kalirasu.",
    );
    expect(socialKnowledge([])).toBe("");
  });

  it("the footer, home page and chat route all use the settings", () => {
    expect(readFileSync("components/sections/Hire.tsx", "utf8")).toContain("<SocialLinks links={socialLinks()}");
    expect(readFileSync("app/layout.tsx", "utf8")).toContain("personJsonLd(siteUrl, socialLinks())");
    expect(readFileSync("app/api/chat/route.ts", "utf8")).toContain("socialKnowledge(socialLinks())");
    expect(readFileSync(".env.example", "utf8")).toContain("# SOCIAL_LINKEDIN_URL=");
  });
});
