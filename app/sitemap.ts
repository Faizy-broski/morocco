import type { MetadataRoute } from "next";
import { SITE_URL } from "@/app/lib/site";
import { GUIDES } from "@/app/lib/guides-data";

// Public pages only. Admin, private application links and API routes are left out on purpose.
const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/apply", priority: 0.9, changeFrequency: "monthly" },
  { path: "/services", priority: 0.8, changeFrequency: "monthly" },
  { path: "/visa-types", priority: 0.8, changeFrequency: "monthly" },
  { path: "/how-it-works", priority: 0.7, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.6, changeFrequency: "monthly" },
  { path: "/track", priority: 0.4, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const guides = GUIDES.map((g) => ({
    path: `/${g.slug}`,
    priority: g.kind === "pillar" ? 0.9 : g.kind === "guide" ? 0.8 : 0.7,
    changeFrequency: "monthly" as const,
  }));
  return [...PAGES, ...guides].map((p) => ({
    url: `${SITE_URL}${p.path}`,
    lastModified: now,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
}
