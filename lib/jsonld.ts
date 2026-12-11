import { profile } from "./profile";

/** schema.org Person data for search engines, built only from facts in lib/profile.ts. */
export function personJsonLd(siteUrl: string) {
  const [city, region, country] = profile.location.split(",").map((s) => s.trim());
  const current = profile.experience.filter((e) => e.period.includes("Present"));
  const employer = current.find((e) => e.role !== "Founder");
  const founded = current.find((e) => e.role === "Founder");
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    description: profile.tagline,
    knowsAbout: profile.expertise.map((e) => e.title),
    knowsLanguage: profile.languages,
    url: siteUrl,
    image: `${siteUrl}${profile.photo}`,
    address: { "@type": "PostalAddress", addressLocality: city, addressRegion: region, addressCountry: country },
    ...(employer && { worksFor: { "@type": "Organization", name: employer.company } }),
    ...(founded && {
      founder: { "@type": "Organization", name: founded.company, url: profile.contact.website },
    }),
    sameAs: [profile.contact.website],
  };
}

/** Serialises JSON-LD safely for a <script> tag (escapes "<" so content can't close the tag). */
export function toJsonLdScript(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
