import "server-only";
import type { Locale } from "@/i18n/routing";
import { archiveQuery, type ArchiveImage, type ArchiveName } from "./collection";
import type { PortableTextBlock } from "next-sanity";

export type Article = {
  slug: string;
  title: string;
  excerpt?: string;
  publishedAt: string;
  category?: ArchiveName;
  format: string;
  sourceName?: string;
  sourceUrl?: string;
  cover?: ArchiveImage;
  locales: Locale[];
};

const ready = (locale: Locale) => `defined(title.${locale}) && title.${locale} != "" && count(body.${locale}) > 0`;
const filter = (locale: Locale) => `_type == "article" && defined(slug.current) && ${ready(locale)}`;
const fields = (locale: Locale) => `
  "slug": slug.current, "title": title.${locale}, "excerpt": excerpt.${locale},
  publishedAt, category->{_id, name}, format, sourceName, sourceUrl,
  "cover": coverImage{"url": asset->url, alt},
  "locales": select(${ready("ka")} => ["ka"], []) + select(${ready("en")} => ["en"], [])
`;

export async function getBlog(locale: Locale) {
  return await archiveQuery<{ articles: Article[]; categories: ArchiveName[] }>(`{
    "articles": *[${filter(locale)}] | order(publishedAt desc, _id){${fields(locale)}},
    "categories": *[_type == "category"] | order(coalesce(displayOrder, 9999), name.en, name.ka){_id, name}
  }`, {}, "blog") ?? { articles: [], categories: [] };
}

export function getArticle(locale: Locale, slug: string) {
  return archiveQuery<Article & { body: PortableTextBlock[] }>(`
    *[${filter(locale)} && slug.current == $slug][0]{
      ${fields(locale)},
      "body": body.${locale}[]{..., _type == "archiveImage" => {"url": asset->url}}
    }
  `, { slug }, "blog");
}
