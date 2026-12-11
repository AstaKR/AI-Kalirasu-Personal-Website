/** Public base URL of the site: the Vercel production domain, or localhost in development. */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

/**
 * Google Search Console ownership code, from the GOOGLE_SITE_VERIFICATION setting (Vercel →
 * Settings → Environment Variables). Accepts the bare code or the whole meta tag Google shows.
 */
export function searchVerification(): { google: string } | undefined {
  const raw = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  if (!raw) return undefined;
  const code = raw.match(/content=["']([^"']+)["']/)?.[1] ?? raw;
  return { google: code.trim() };
}
