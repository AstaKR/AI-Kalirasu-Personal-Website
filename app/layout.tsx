import type { Viewport } from "next";
import { Manrope, Sora } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { introBootScript } from "@/lib/heroIntro";
import { personJsonLd, toJsonLdScript } from "@/lib/jsonld";
import { socialLinks } from "@/lib/social";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const body = Manrope({ variable: "--font-body", subsets: ["latin"] });
const head = Sora({ variable: "--font-head", subsets: ["latin"], weight: ["400", "600", "700", "800"] });

export { metadata } from "@/lib/siteMeta";

export const viewport: Viewport = { themeColor: "#0B0820" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${head.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Marks <html data-intro="pending"> before first paint when the hero intro should play. */}
        <script dangerouslySetInnerHTML={{ __html: introBootScript() }} />
      </head>
      <body className="min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLdScript(personJsonLd(siteUrl, socialLinks())) }}
        />
        <noscript>
          <style>{"[data-reveal],[data-reveal-words] .rw,.section-seam{opacity:1!important;transform:none!important}[data-project-tabs]{display:none!important}[data-project-panel][hidden]{display:block!important}[data-skill-detail][hidden]{display:block!important}"}</style>
        </noscript>
        {children}
        {/* Cookie-free visitor counts; the script only exists on Vercel. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
