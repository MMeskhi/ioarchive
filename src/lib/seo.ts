import type { Metadata } from "next";
import { localizedHref } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

export function siteOrigin() {
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.NEXT_PUBLIC_SITE_URL || (productionHost ? `https://${productionHost}` : "");
  return url ? new URL(url).origin : undefined;
}

export function publicMetadata({ locale, path = "/", title, description, image, locales = routing.locales, article = false }: {
  locale: Locale;
  path?: string;
  title: string;
  description?: string;
  image?: string;
  locales?: readonly Locale[];
  article?: boolean;
}): Metadata {
  const origin = siteOrigin();
  const canonical = origin ? origin + localizedHref(locale, path) : undefined;
  const images = image ?? (origin ? origin + "/social.png" : undefined);
  return {
    title,
    description,
    alternates: origin ? {
      canonical,
      languages: Object.fromEntries(locales.map((language) => [language, origin + localizedHref(language, path)])),
    } : undefined,
    openGraph: { title, description, url: canonical, type: article ? "article" : "website", siteName: "iosarchive",
      locale: locale === "ka" ? "ka_GE" : "en_US", images: images ? [images] : undefined },
    twitter: { card: "summary_large_image", title, description, images: images ? [images] : undefined },
  };
}
