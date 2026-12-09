import type { Metadata, Viewport } from "next";
import { Manrope, Sora } from "next/font/google";
import "./globals.css";

const body = Manrope({ variable: "--font-body", subsets: ["latin"] });
const head = Sora({ variable: "--font-head", subsets: ["latin"], weight: ["400", "600", "700", "800"] });

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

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
  openGraph: {
    title: "Kalirasu K | IT Manager",
    description: "Healthcare & multi-site IT: 14 hospital branches, 85+ stores. Hire me or start a project.",
    images: [{ url: "/hero.webp", width: 1672, height: 941 }],
    type: "profile",
  },
};

export const viewport: Viewport = { themeColor: "#030a1a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${head.variable} antialiased`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
