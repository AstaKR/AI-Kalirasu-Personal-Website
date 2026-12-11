import type { Metadata, Viewport } from "next";
import { Manrope, Sora } from "next/font/google";
import { introBootScript } from "@/lib/heroIntro";
import { personJsonLd, toJsonLdScript } from "@/lib/jsonld";
import { searchVerification, siteUrl } from "@/lib/site";
import "./globals.css";

const body = Manrope({ variable: "--font-body", subsets: ["latin"] });
const head = Sora({ variable: "--font-head", subsets: ["latin"], weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Kalirasu K | IT Manager: Healthcare & Multi-Site IT",
  description:
    "IT Manager in Chennai leading IT for a 14-branch hospital network. Sophos firewall, VPN, Synology NAS, HMS implementation. Available for full-time, part-time and freelance work.",
  keywords: [
    "IT Manager Chennai",
    "Hospital IT Manager",
    "Healthcare IT",
    "Sophos Firewall",
    "Synology NAS",
    "HMS implementation",
    "Freelance IT consultant Chennai",
  ],
  alternates: { canonical: "/" },
  verification: searchVerification(),
  openGraph: {
    title: "Kalirasu K | IT Manager",
    description: "Healthcare & multi-site IT: 14 hospital branches, 85+ stores. Hire me or start a project.",
    images: [{ url: "/hero.webp", width: 1672, height: 941 }],
    type: "profile",
  },
};

export const viewport: Viewport = { themeColor: "#050B18" };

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
          dangerouslySetInnerHTML={{ __html: toJsonLdScript(personJsonLd(siteUrl)) }}
        />
        <noscript>
          <style>{"[data-reveal],[data-reveal-words] .rw,.section-seam{opacity:1!important;transform:none!important}[data-project-tabs]{display:none!important}[data-project-panel][hidden]{display:block!important}[data-skill-detail][hidden]{display:block!important}"}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
