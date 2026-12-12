import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, ChevronDown, Mail, MessageCircle, Sparkles, Users } from "lucide-react";
import LogoMark from "@/components/brand/LogoMark";
import { Button } from "@/components/design";
import { Icon } from "@/components/icons";
import Mountains from "@/components/sections/hero/Mountains";
import { askHref } from "@/lib/askLink";
import { emailLink, profile, whatsappLink } from "@/lib/profile";
import { toJsonLdScript } from "@/lib/jsonld";
import { breadcrumbJsonLd, faqJsonLd, servicePage, servicePages, serviceJsonLd } from "@/lib/seo";
import { serviceDetails, serviceProof } from "@/lib/serviceDetails";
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

function SectionTitle({ eyebrow, children, id }: { eyebrow: string; children: React.ReactNode; id: string }) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-2 font-display text-3xl font-bold leading-tight text-snow sm:text-4xl">
        {children}
      </h2>
    </div>
  );
}

/** A standalone, search-friendly page for one service. Light: no 3D, no chat (Ask AI opens it on the home page). */
export default async function ServicePageView({ params }: Props) {
  const p = servicePage((await params).slug);
  if (!p) notFound();
  const d = serviceDetails(p.icon);
  const proof = serviceProof(p.icon);
  const others = servicePages().filter((o) => o.slug !== p.slug);
  const hello = `Hi Kalirasu, I saw your website. I need help with: ${p.title}.`;
  const freelance = profile.hireOptions.find((h) => h.title === "Freelance project");
  const partTime = profile.hireOptions.find((h) => h.title === "Part-time");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(serviceJsonLd(siteUrl, p)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(breadcrumbJsonLd(siteUrl, p)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdScript(faqJsonLd(p)) }} />

      <header className="relative z-20">
        <div className="mx-auto flex min-h-[72px] max-w-[1240px] items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" className="flex min-h-11 items-center gap-2.5">
            <LogoMark className="h-9 w-9" />
            <span className="whitespace-nowrap font-display text-base font-bold tracking-wide text-snow sm:text-lg">AI KALIRASU</span>
            <span className="sr-only">, home</span>
          </Link>
          <nav aria-label="Page" className="flex items-center gap-2">
            <Link href="/#services" className="hidden min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-snow/85 hover:text-cyan sm:inline-flex">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All services
            </Link>
            <Button href="/#contact" className="whitespace-nowrap !rounded-full !px-4 sm:!px-5" iconRight={<ArrowUpRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />}>
              Let’s Connect
            </Button>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden pb-24 pt-6 sm:pb-32">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(800px_480px_at_70%_75%,rgba(255,138,76,0.26),transparent_65%),radial-gradient(700px_460px_at_85%_10%,rgba(124,58,237,0.30),transparent_60%)]" />
          <Mountains className="-z-10 opacity-80" />
          <div className="mx-auto max-w-[1240px] px-5 md:px-8">
            <nav aria-label="Breadcrumb" className="text-sm text-snow/70">
              <ol className="flex flex-wrap gap-2">
                <li><Link href="/" className="inline-block py-2 hover:text-cyan">Home</Link> <span aria-hidden="true">›</span></li>
                <li><Link href="/#services" className="inline-block py-2 hover:text-cyan">Services</Link> <span aria-hidden="true">›</span></li>
                <li aria-current="page" className="py-2 text-snow">{p.title}</li>
              </ol>
            </nav>

            <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
              <div>
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan/40 bg-gradient-to-br from-cyan/20 to-pink/15 text-cyan shadow-[0_0_30px_-8px_#FF9A4D]">
                    <Icon name={p.icon} className="h-7 w-7" />
                  </div>
                  <p className="eyebrow">{profile.name} · {profile.role}</p>
                </div>
                <h1 className="mt-5 font-display text-[clamp(2.25rem,3vw+1rem,4rem)] font-extrabold leading-[1.05] text-snow text-balance">
                  {p.title} <span className="text-sunset">in Chennai</span>
                </h1>
                <p className="mt-5 max-w-2xl text-lg text-snow/85">{p.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Includes">
                  {p.tags.map((t) => (
                    <li key={t} className="rounded-full border border-cyan/30 bg-cyan/5 px-3 py-1 text-sm text-snow/90">{t}</li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button href={whatsappLink(hello)} external target="_blank" rel="noopener noreferrer" variant="sunset" size="lg" className="!rounded-full" icon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}>
                    Start on WhatsApp
                  </Button>
                  <Button href={emailLink(`${p.title}: enquiry from your website`, hello)} variant="secondary" size="lg" className="!rounded-full" icon={<Mail className="h-5 w-5" aria-hidden="true" />}>
                    Email Kalirasu
                  </Button>
                  <Button href={askHref(`Can Kalirasu help with ${p.title}?`)} variant="ghost" size="lg" icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}>
                    Ask AI about this service
                  </Button>
                </div>
              </div>

              {/* At a glance */}
              <aside aria-label="At a glance" className="glass rounded-3xl p-6">
                <p className="eyebrow">At a glance</p>
                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="text-mist">Backed by</dt>
                    <dd className="mt-0.5 font-semibold text-snow">{p.related.title}</dd>
                  </div>
                  <div>
                    <dt className="text-mist">Tools</dt>
                    <dd className="mt-0.5 font-semibold text-snow">{d.tools.slice(0, 4).join(" · ")}</dd>
                  </div>
                  <div>
                    <dt className="text-mist">Based in</dt>
                    <dd className="mt-0.5 font-semibold text-snow">{profile.location}</dd>
                  </div>
                  <div>
                    <dt className="text-mist">Languages</dt>
                    <dd className="mt-0.5 font-semibold text-snow">{profile.languages.join(" and ")}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1240px] space-y-24 px-5 pb-24 md:px-8">
          {/* Who it's for */}
          <section aria-labelledby="for">
            <SectionTitle eyebrow="Who it’s for" id="for">
              Built for <span className="text-sunset">teams like yours</span>
            </SectionTitle>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {d.audiences.map((a) => (
                <li key={a.title} data-glow="" className="glass glass-tile rounded-3xl p-6">
                  <Users className="h-7 w-7 text-pink" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-4 font-display text-lg font-semibold text-snow">{a.title}</h3>
                  <p className="mt-2 text-sm text-mist">{a.text}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* What's included */}
          <section aria-labelledby="includes">
            <SectionTitle eyebrow="What’s included" id="includes">
              Everything you need, <span className="text-sunset">set up properly</span>
            </SectionTitle>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {d.includes.map((x) => (
                <li key={x.title} className="flex gap-4 rounded-2xl border border-cyan/15 bg-raised/40 p-5">
                  <BadgeCheck className="mt-0.5 h-6 w-6 shrink-0 text-cyan" strokeWidth={1.6} aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-snow">{x.title}</h3>
                    <p className="mt-1 text-sm text-mist">{x.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* How it works */}
          <section aria-labelledby="how">
            <SectionTitle eyebrow="How it works" id="how">
              Four clear <span className="text-sunset">steps</span>
            </SectionTitle>
            <ol className="relative mt-10 grid gap-6 md:grid-cols-4">
              <span aria-hidden="true" className="absolute left-6 top-6 hidden h-0.5 w-[calc(100%-3rem)] bg-gradient-to-r from-violet via-pink to-cyan shadow-[0_0_12px_rgba(255,138,92,0.7)] md:block" />
              {d.steps.map((s, i) => (
                <li key={s.title} className="relative">
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-cyan/50 bg-bg font-display text-lg font-bold text-cyan shadow-[0_0_20px_-4px_#FF9A4D]">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-snow">{s.title}</h3>
                  <p className="mt-1 text-sm text-mist">{s.text}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Proof */}
          <section aria-labelledby="proof" className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionTitle eyebrow="Proof from real work" id="proof">
                Done before, <span className="text-sunset">in production</span>
              </SectionTitle>
              <p className="mt-4 text-mist">
                These lines come straight from Kalirasu’s experience: {p.related.description.charAt(0).toLowerCase() + p.related.description.slice(1)}
              </p>
              <div className="mt-6">
                <h3 className="eyebrow !text-snow/80">Tools I use</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {d.tools.map((t) => (
                    <li key={t} className="rounded-full border border-violet/40 bg-violet/10 px-3 py-1 text-sm text-snow">{t}</li>
                  ))}
                </ul>
              </div>
            </div>
            <ul className="space-y-3">
              {proof.map((x) => (
                <li key={x.text} className="glass rounded-2xl p-5">
                  <p className="text-snow">“{x.text}”</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-cyan">{x.where}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQ */}
          <section aria-labelledby="faq">
            <SectionTitle eyebrow="Common questions" id="faq">
              Good to <span className="text-sunset">know</span>
            </SectionTitle>
            <div className="mt-8 grid gap-3 lg:grid-cols-2">
              {d.faqs.map((f) => (
                <details key={f.q} className="group glass rounded-2xl px-5 py-1 open:pb-4">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-snow [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-cyan transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="text-sm leading-relaxed text-mist">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Ways to work + contact */}
          <section aria-labelledby="work-together" className="glass relative overflow-hidden rounded-3xl p-6 sm:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_300px_at_90%_100%,rgba(255,138,76,0.22),transparent_70%)]" />
            <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <h2 id="work-together" className="font-display text-3xl font-bold text-snow">
                  Let’s Build <span className="text-sunset">Something Together</span>
                </h2>
                <ul className="mt-4 space-y-2 text-snow/85">
                  {[freelance, partTime].filter(Boolean).map((h) => (
                    <li key={h!.title}><strong className="text-snow">{h!.title}:</strong> {h!.description}</li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-mist">
                  Phone{" "}
                  <a href={`tel:${profile.contact.phone.replace(/\s/g, "")}`} className="inline-block py-2 font-semibold text-cyan hover:text-snow">{profile.contact.phone}</a>
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <Button href={whatsappLink(hello)} external target="_blank" rel="noopener noreferrer" variant="sunset" size="lg" className="!rounded-full" icon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}>
                  Start on WhatsApp
                </Button>
                <Button href={emailLink(`${p.title}: enquiry from your website`, hello)} variant="secondary" size="lg" className="!rounded-full" icon={<Mail className="h-5 w-5" aria-hidden="true" />}>
                  Email Kalirasu
                </Button>
              </div>
            </div>
          </section>

          {/* Other services */}
          <section aria-labelledby="other-services">
            <SectionTitle eyebrow="More services" id="other-services">
              Other ways I can <span className="text-sunset">help</span>
            </SectionTitle>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/services/${o.slug}`} data-glow="" className="glass glass-tile flex h-full flex-col gap-3 rounded-2xl p-5 text-snow hover:text-cyan">
                    <Icon name={o.icon} className="h-7 w-7 text-cyan" />
                    <span className="font-semibold">{o.title}</span>
                    <span className="mt-auto inline-flex items-center gap-1 text-xs text-mist">
                      Learn more <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </>
  );
}
