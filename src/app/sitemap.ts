import type { MetadataRoute } from "next";
import { localizedHref } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { siteOrigin } from "@/lib/seo";
import { getBlog } from "@/sanity/blog";
import { getCollection } from "@/sanity/collection";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin) return [];
  const [{ shirts }, ...blogs] = await Promise.all([getCollection(), ...routing.locales.map(getBlog)]);
  const entry = (path: string, locale: Locale, locales: readonly Locale[] = routing.locales) => ({
    url: origin + localizedHref(locale, path),
    alternates: { languages: Object.fromEntries(locales.map((language) => [language, origin + localizedHref(language, path)])) },
  });
  return routing.locales.flatMap((locale, index) => [
    ...["/", "/collection", "/stats", "/blog"].map((path) => entry(path, locale)),
    ...shirts.map(({ slug }) => entry(`/collection/${encodeURIComponent(slug)}`, locale)),
    ...blogs[index].articles.map(({ slug, locales }) => entry(`/blog/${encodeURIComponent(slug)}`, locale, locales)),
  ]);
}
