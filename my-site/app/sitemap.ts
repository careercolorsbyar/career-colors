import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return [];

  const publicRoutes = [
    "/",
    "/about",
    "/founder",
    "/pricing",
    "/testimonials",
    "/contact",
  ];

  const entries: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: `${siteUrl}${route === "/" ? "" : route}`,
  }));
  const includedUrls = new Set(entries.map((entry) => entry.url));

  const reservedSlugs = new Set([
    "about",
    "founder",
    "pricing",
    "testimonials",
    "contact",
    "register",
    "checkout",
    "order-confirmation",
    "admin",
    "student",
    "website-preview",
    "api",
    "_next",
  ]);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("website_pages")
    .select("slug")
    .eq("is_published", true);

  if (!error) {
    for (const page of data ?? []) {
      if (typeof page.slug !== "string") continue;
      const slug = page.slug.trim();
      if (
        !slug ||
        slug !== page.slug ||
        slug.includes("/") ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
        reservedSlugs.has(slug.toLowerCase())
      ) {
        continue;
      }

      const url = `${siteUrl}/${slug}`;
      if (includedUrls.has(url)) continue;
      includedUrls.add(url);
      entries.push({ url });
    }
  }

  return entries;
}
