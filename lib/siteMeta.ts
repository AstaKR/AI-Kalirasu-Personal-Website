import type { Metadata } from "next";
import { searchVerification, siteUrl } from "./site";

const title = "Kalirasu K | IT Manager & Healthcare IT Consultant, Chennai";
export const share = { url: "/og.png", width: 1200, height: 630, alt: "Kalirasu K, IT Manager and Healthcare IT Consultant, Chennai" };

/** Search and sharing details for the home page (and defaults for every page). */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description:
    "IT Manager in Chennai leading IT for a 14-branch hospital network: Sophos firewall, VPN, Synology NAS, HMS. Open to full-time, part-time and freelance work.",
  keywords: [
    "IT Manager Chennai",
    "Hospital IT Manager",
    "Healthcare IT",
    "Healthcare IT consultant Chennai",
    "Sophos Firewall",
    "Synology NAS",
    "HMS implementation",
    "Freelance IT consultant Chennai",
    "Clinic IT setup Chennai",
  ],
  alternates: { canonical: "/" },
  verification: searchVerification(),
  openGraph: {
    title,
    description: "Healthcare & multi-site IT: 14 hospital branches, 85+ stores. Hire me or start a project.",
    url: "/",
    siteName: "Kalirasu K",
    locale: "en_IN",
    images: [share],
    type: "profile",
  },
  twitter: { card: "summary_large_image", title, images: [share.url] },
};
