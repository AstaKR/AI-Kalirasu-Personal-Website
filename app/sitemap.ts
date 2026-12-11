import type { MetadataRoute } from "next";
import { servicePages } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    ...servicePages().map((p) => ({ url: `${siteUrl}/services/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${siteUrl}/Kalirasu_K_IT_Manager_Resume.pdf`, changeFrequency: "monthly", priority: 0.6 },
  ];
}
