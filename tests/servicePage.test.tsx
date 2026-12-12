import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ServicePageView, { generateMetadata, generateStaticParams } from "../app/services/[slug]/page";
import { Services } from "../components/sections/Cards";
import { servicePages } from "../lib/seo";

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("service page", () => {
  it("is built ahead of time for every service", async () => {
    expect(await generateStaticParams()).toEqual(servicePages().map((p) => ({ slug: p.slug })));
  });

  it("has its own title, description and address for Google", async () => {
    const m = await generateMetadata(params("firewall-vpn"));
    expect(m.title).toBe("Firewall & VPN in Chennai | Kalirasu K");
    expect(m.description).toMatch(/^Sophos firewall setup/);
    expect(m.alternates?.canonical).toBe("/services/firewall-vpn");
    expect(m.openGraph?.url).toBe("/services/firewall-vpn");
    expect(JSON.stringify(m.openGraph)).toContain("/og.png");
    expect(m.twitter).toMatchObject({ card: "summary_large_image", images: ["/og.png"] });
  });

  it("unknown service addresses show the not-found page", async () => {
    // cacheComponents does not allow dynamicParams=false, so the status stays 200, but the
    // not-found page carries noindex, so Google drops it.
    await expect(ServicePageView(params("nope"))).rejects.toThrow();
  });

  it("shows the service, the matching experience and ways to get in touch", async () => {
    const html = renderToStaticMarkup(await ServicePageView(params("nas-backup-disaster-recovery")));
    expect(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1].replace(/<[^>]+>/g, "")).toBe("NAS Backup &amp; Disaster Recovery in Chennai");
    expect(html).toContain("Synology NAS, RAID, scheduled backups");
    expect(html).toContain("Servers &amp; Storage");
    expect(html).toContain("https://wa.me/918870146788?text=");
    expect(html).toContain("mailto:astakr108@gmail.com");
    expect(html).toContain('href="/"');
    // links to the other services, not to itself
    expect(html).toContain('href="/services/firewall-vpn"');
    expect(html).not.toContain('href="/services/nas-backup-disaster-recovery"');
    expect((html.match(/application\/ld\+json/g) || []).length).toBe(3); // service, breadcrumb, FAQ
  });

  it("the home page service cards link to their pages", () => {
    const html = renderToStaticMarkup(<Services />);
    for (const p of servicePages()) expect(html).toContain(`href="/services/${p.slug}"`);
  });
});
