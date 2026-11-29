import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";

// Rebuilt hourly, so newly published books reach search engines without a redeploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = createPublicClient();

  const [{ data: ebooks }, { data: categories }] = await Promise.all([
    supabase.from("ebooks").select("id, created_at, category_id").eq("active", true),
    supabase.from("categories").select("id"),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${siteUrl}/refund-policy`, changeFrequency: "yearly", priority: 0.1 },
  ];

  const bookRoutes: MetadataRoute.Sitemap = (ebooks ?? []).map((ebook) => ({
    url: `${siteUrl}/book/${ebook.id}`,
    lastModified: ebook.created_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Each subject's page in the shop is a landing page of its own (its own
  // title, heading and canonical URL); list the ones that have books.
  const used = new Set((ebooks ?? []).map((e) => e.category_id));
  const subjectRoutes: MetadataRoute.Sitemap = (categories ?? [])
    .filter((c) => used.has(c.id))
    .map((c) => ({ url: `${siteUrl}/shop?category=${c.id}`, changeFrequency: "weekly", priority: 0.7 }));

  return [...staticRoutes, ...subjectRoutes, ...bookRoutes];
}
