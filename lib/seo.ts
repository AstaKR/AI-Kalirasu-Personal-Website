import { profile, type Card } from "./profile";
import { serviceDetails } from "./serviceDetails";

/** Which expertise area backs each service, so a service page can show the matching experience. */
const RELATED: Record<string, string> = {
  hospital: "Healthcare IT & HMS",
  lock: "Network & Security",
  database: "Servers & Storage",
  wrench: "IT Leadership",
  zap: "Cloud & Automation",
  laptop: "Software Products",
};

export type ServicePage = Card & {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  related: Card;
};

/** "Firewall & VPN" → "firewall-vpn". */
export function serviceSlug(title: string) {
  return title.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/** One search-friendly page per service, built only from the wording in lib/profile.ts. */
export function servicePages(): ServicePage[] {
  return profile.services.map((s) => ({
    ...s,
    slug: serviceSlug(s.title),
    metaTitle: `${s.title} in Chennai | ${profile.name}`,
    metaDescription: `${s.description} ${profile.name}, ${profile.role}, Chennai.`,
    related: profile.expertise.find((e) => e.title === RELATED[s.icon]) ?? profile.expertise[0],
  }));
}

export function servicePage(slug: string) {
  return servicePages().find((p) => p.slug === slug);
}

const person = (siteUrl: string) => ({ "@type": "Person", name: profile.name, jobTitle: profile.role, url: siteUrl });

/** schema.org data for LevelUp Systems, the business clients hire. */
export function businessJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "LevelUp Systems",
    url: profile.contact.website,
    telephone: profile.contact.phone,
    email: profile.contact.email,
    image: `${siteUrl}/og.png`,
    areaServed: { "@type": "City", name: "Chennai" },
    founder: person(siteUrl),
    makesOffer: servicePages().map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: p.title, url: `${siteUrl}/services/${p.slug}` },
    })),
  };
}

export function serviceJsonLd(siteUrl: string, p: ServicePage) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.title,
    description: p.description,
    url: `${siteUrl}/services/${p.slug}`,
    areaServed: { "@type": "City", name: "Chennai" },
    provider: person(siteUrl),
  };
}

export function breadcrumbJsonLd(siteUrl: string, p: ServicePage) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Services", item: `${siteUrl}/#services` },
      { "@type": "ListItem", position: 3, name: p.title, item: `${siteUrl}/services/${p.slug}` },
    ],
  };
}

/** LevelUp Systems products as SoftwareApplication entries (no prices or ratings: none are published). */
export function productsJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": profile.products.map((p) => ({
      "@type": "SoftwareApplication",
      name: p.name,
      description: p.description,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: p.category,
      operatingSystem: "Web",
      url: p.link ?? `${siteUrl}/#products`,
      creativeWorkStatus: p.status,
      publisher: { "@type": "Organization", name: "LevelUp Systems", url: profile.contact.website },
      author: { "@type": "Person", name: profile.name, url: siteUrl },
    })),
  };
}

/** The common questions on a service page, for search engines. */
export function faqJsonLd(p: ServicePage) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: serviceDetails(p.icon).faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
