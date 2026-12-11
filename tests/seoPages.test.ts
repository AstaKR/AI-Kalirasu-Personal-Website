import { describe, expect, it } from "vitest";
import { profile } from "../lib/profile";
import { breadcrumbJsonLd, businessJsonLd, servicePage, servicePages, serviceJsonLd, serviceSlug } from "../lib/seo";
import sitemap from "../app/sitemap";

describe("service pages", () => {
  it("one page per service, with clean web addresses", () => {
    expect(servicePages().map((p) => p.slug)).toEqual([
      "hospital-clinic-it-setup",
      "firewall-vpn",
      "nas-backup-disaster-recovery",
      "it-support-amc",
      "business-automation",
      "custom-software",
    ]);
    expect(serviceSlug("  Firewall & VPN ")).toBe("firewall-vpn");
  });

  it("uses only the site's own wording, plus Chennai in titles", () => {
    for (const p of servicePages()) {
      const s = profile.services.find((x) => x.title === p.title)!;
      expect(p.description).toBe(s.description);
      expect(p.metaTitle).toBe(`${s.title} in Chennai | Kalirasu K`);
      expect(p.metaDescription.startsWith(s.description)).toBe(true);
      expect(p.metaDescription.length).toBeLessThanOrEqual(160);
      expect(profile.expertise).toContainEqual(p.related);
    }
  });

  it("finds a page by its address, and nothing for an unknown one", () => {
    expect(servicePage("firewall-vpn")?.title).toBe("Firewall & VPN");
    expect(servicePage("nope")).toBeUndefined();
  });

  it("every service page is in the sitemap", () => {
    const urls = sitemap().map((u) => u.url);
    for (const p of servicePages()) expect(urls.some((u) => u.endsWith(`/services/${p.slug}`))).toBe(true);
  });
});

describe("Google profile data", () => {
  const site = "https://example.test";

  it("describes LevelUp Systems as a business serving Chennai, founded by Kalirasu", () => {
    const b = businessJsonLd(site);
    expect(b["@type"]).toBe("ProfessionalService");
    expect(b.name).toBe("LevelUp Systems");
    expect(b.url).toBe(profile.contact.website);
    expect(b.telephone).toBe(profile.contact.phone);
    expect(b.areaServed).toEqual({ "@type": "City", name: "Chennai" });
    expect(b.founder).toMatchObject({ "@type": "Person", name: profile.name, url: site });
    expect(b.makesOffer).toHaveLength(profile.services.length);
  });

  it("describes each service page with its provider", () => {
    const p = servicePages()[1];
    const s = serviceJsonLd(site, p);
    expect(s).toMatchObject({
      "@type": "Service",
      name: "Firewall & VPN",
      url: `${site}/services/firewall-vpn`,
      provider: { "@type": "Person", name: profile.name, url: site },
    });
  });

  it("gives a breadcrumb trail Home > Services > page", () => {
    const b = breadcrumbJsonLd(site, servicePages()[0]);
    expect(b.itemListElement.map((i: { name: string }) => i.name)).toEqual(["Home", "Services", "Hospital & Clinic IT Setup"]);
    expect(b.itemListElement[1].item).toBe(`${site}/#services`);
  });
});
