// Social profile links, set in Vercel's environment variables (see .env.example). A profile shows on
// the site only once its link is set and points to that platform's own website, so a typo can never
// send visitors somewhere else. Read on the server only.

export type SocialId = "linkedin" | "instagram" | "facebook" | "youtube";
export type SocialLink = { id: SocialId; label: string; url: string };

export const SOCIALS: { id: SocialId; label: string; env: string; hosts: string[] }[] = [
  { id: "linkedin", label: "LinkedIn", env: "SOCIAL_LINKEDIN_URL", hosts: ["linkedin.com"] },
  { id: "instagram", label: "Instagram", env: "SOCIAL_INSTAGRAM_URL", hosts: ["instagram.com"] },
  { id: "facebook", label: "Facebook", env: "SOCIAL_FACEBOOK_URL", hosts: ["facebook.com", "fb.com"] },
  { id: "youtube", label: "YouTube", env: "SOCIAL_YOUTUBE_URL", hosts: ["youtube.com", "youtu.be"] },
];

function checked(raw: string | undefined, hosts: string[]): string | undefined {
  const value = raw?.trim();
  if (!value) return undefined;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return undefined;
  }
  if (url.protocol === "http:") url.protocol = "https:";
  if (url.protocol !== "https:") return undefined;
  const host = url.hostname.toLowerCase();
  if (!hosts.some((h) => host === h || host.endsWith(`.${h}`))) return undefined;
  return url.href;
}

export function socialLinks(env: Record<string, string | undefined> = process.env): SocialLink[] {
  return SOCIALS.flatMap(({ id, label, env: key, hosts }) => {
    const url = checked(env[key], hosts);
    return url ? [{ id, label, url }] : [];
  });
}

/** One line for the AI's facts, so it can share the profiles that are set (and no others). */
export function socialKnowledge(links: SocialLink[]): string {
  return links.length ? `Social profiles: ${links.map((l) => `${l.label} ${l.url}`).join("; ")}.` : "";
}
