import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, GlassTile } from "@/components/design";
import { Icon } from "@/components/icons";
import { emailLink, profile, whatsappLink } from "@/lib/profile";
import { toJsonLdScript } from "@/lib/jsonld";
import { breadcrumbJsonLd, servicePage, servicePages, serviceJsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { share } from "@/lib/siteMeta";

type Props = { params: Promise<{ slug: string }> };

// The whole page depends on the slug, so navigations wait for it (the pages are prerendered, so briefly).
export const instant = false;

export async function generateStaticParams() {
  return servicePages().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = servicePage((await params).slug);
  if (!p) return {};
  const url = `/services/${p.slug}`;
  return {
    title: p.metaTitle,
    description: p.metaDescription,
    alternates: { canonical: url },
    openGraph: { title: p.metaTitle, description: p.metaDescription, url, type: "website", images: [share] },
    twitter: { card: "summary_large_image", title: p.metaTitle, images: [share.url] },
  };
}

/** A standalone, search-friendly page for one service. Light: no 3D, no chat. */
export default async function ServicePageView({ params }: Props) {
  const p = servicePage((await params).slug);
  if (!p) notFound();
  const others = servicePages().filter((o) => o.slug !== p.slug);
  const hello = `Hi Kalirasu, I saw your website. I need help with: ${p.title}.`;
  const freelance = profile.hireOptions.find((h) => h.title === "Freelance project");
  const partTime = profile.hireOptions.find((h) => h.title === "Part-time");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(serviceJsonLd(siteUrl, p)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(breadcrumbJsonLd(siteUrl, p)) }} />
      <header className="container-x flex min-h-16 items-center justify-between gap-4 py-3">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-lg font-bold text-snow">
          Kalirasu <span className="ml-1 text-cyan">K</span>
          <span className="sr-only">, home</span>
        </Link>
        <Link href="/#services" className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan hover:text-snow">
          All services
        </Link>
      </header>

      <main className="container-x pb-24 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-snow/70">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/" className="inline-block py-2 hover:text-cyan">Home</Link> <span aria-hidden="true">›</span></li>
            <li><Link href="/#services" className="inline-block py-2 hover:text-cyan">Services</Link> <span aria-hidden="true">›</span></li>
            <li aria-current="page" className="text-snow">{p.title}</li>
          </ol>
        </nav>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-cyan/25 bg-blue/15 text-cyan">
            <Icon name={p.icon} className="h-7 w-7" />
          </div>
          <p className="eyebrow">{profile.name} · {profile.role}</p>
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold text-snow sm:text-5xl">{p.title} in Chennai</h1>
        <p className="mt-5 max-w-2xl text-lg text-snow/80">{p.description}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Includes">
          {p.tags.map((t) => (
            <li key={t} className="rounded-md border border-cyan/20 px-2.5 py-1 text-sm text-snow/85">{t}</li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={whatsappLink(hello)} external target="_blank" rel="noopener noreferrer" size="lg">
            Start on WhatsApp
          </Button>
          <Button href={emailLink(`${p.title}: enquiry from your website`, hello)} variant="secondary" size="lg">
            Email Kalirasu
          </Button>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          <GlassTile className="rounded-2xl p-6">
            <h2 className="text-h3 text-snow">Backed by real experience: {p.related.title}</h2>
            <p className="mt-2 text-snow/75">{p.related.description}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {p.related.tags.map((t) => (
                <li key={t} className="rounded-md border border-cyan/20 px-2 py-0.5 text-xs text-snow/80">{t}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-snow/75">{profile.tagline}</p>
          </GlassTile>
          <GlassTile className="rounded-2xl p-6">
            <h2 className="text-h3 text-snow">Ways to work together</h2>
            <ul className="mt-3 space-y-3 text-snow/80">
              {[freelance, partTime].filter(Boolean).map((h) => (
                <li key={h!.title}><strong className="text-snow">{h!.title}:</strong> {h!.description}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-snow/75">
              Based in {profile.location}. Speaks {profile.languages.join(" and ")}. Phone{" "}
              <a href={`tel:${profile.contact.phone.replace(/\s/g, "")}`} className="inline-block py-2 text-cyan hover:text-snow">{profile.contact.phone}</a>
            </p>
          </GlassTile>
        </div>

        <section className="mt-14" aria-labelledby="other-services">
          <h2 id="other-services" className="text-h3 text-snow">Other services</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/services/${o.slug}`} className="flex min-h-11 items-center gap-3 rounded-xl border border-cyan/15 px-4 py-3 text-snow hover:border-cyan/40 hover:text-cyan">
                  <Icon name={o.icon} className="h-5 w-5 text-cyan" />
                  {o.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
