import Link from "next/link";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import { localizedText } from "@/components/collection/copy";
import { ShirtPhoto } from "@/components/collection/shirt-photo";
import { localizedHref } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { publicMetadata } from "@/lib/seo";
import { getArticle, getBlog } from "@/sanity/blog";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!hasLocale(routing.locales, params.locale)) return [];
  const { articles } = await getBlog(params.locale);
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const article = await getArticle(locale, slug);
  if (!article) return { robots: { index: false, follow: true }, alternates: null, openGraph: null, twitter: null };
  return publicMetadata({
    locale, path: `/blog/${encodeURIComponent(slug)}`, title: article.title, description: article.excerpt,
    image: article.cover?.url, locales: article.locales, article: true,
  });
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const article = await getArticle(locale, slug);
  if (!article) {
    const other = locale === "ka" ? "en" : "ka";
    const original = await getArticle(other, slug);
    if (!original) notFound();
    return (
      <section className="site-container py-14">
        <h1 className="text-3xl font-extrabold">{locale === "ka" ? "ქართული თარგმანი ჯერ არ არის" : "English translation unavailable"}</h1>
        <Link href={localizedHref(other, `/blog/${encodeURIComponent(slug)}`)} className="mt-4 inline-block font-bold text-forest hover:underline" hrefLang={other}>{original.title}</Link>
      </section>
    );
  }
  const date = article.publishedAt ? new Date(article.publishedAt) : null;
  const format = ({
    essay: { ka: "ესე", en: "Essay" }, review: { ka: "მიმოხილვა", en: "Review" },
    story: { ka: "ისტორია", en: "Story" }, shared: { ka: "გაზიარებული სტატია", en: "Shared article" },
  } as Record<string, Record<string, string>>)[article.format]?.[locale];
  const source = article.sourceUrl && /^https?:\/\//i.test(article.sourceUrl) ? article.sourceUrl : undefined;
  return (
    <article className="site-container py-14 md:pb-20">
      <div className="mx-auto max-w-190">
        <Link href={localizedHref(locale, "/blog")} className="font-bold text-forest hover:underline">{locale === "ka" ? "ბლოგზე დაბრუნება" : "Back to blog"}</Link>
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm font-semibold text-forest">
          {article.category && <span className="rounded-full bg-tag px-3 py-1">{localizedText(article.category.name, locale)}</span>}
          {format && <span>{format}</span>}
          {date && <time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Asia/Tbilisi" }).format(date)}</time>}
        </div>
        <h1 className="my-4 text-4xl font-extrabold md:text-5xl">{article.title}</h1>
        {article.excerpt && <p className="mb-6 text-lg text-muted">{article.excerpt}</p>}
        {article.cover?.url && <div className="mb-8 aspect-video overflow-hidden rounded-2xl bg-paper"><ShirtPhoto image={article.cover} locale={locale} width={1200} /></div>}
        {source && <p className="mb-6 font-semibold">{locale === "ka" ? "წყარო" : "Source"}{" · "}
          <a className="text-forest underline" href={source}>{article.sourceName || source}</a></p>}
        <div className="space-y-4 leading-relaxed [&_a]:text-forest [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-forest [&_blockquote]:pl-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:text-xl [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6">
          <PortableText value={article.body} components={{ types: { archiveImage: ({ value }) => value.url
            ? <div className="aspect-[4/3]"><ShirtPhoto image={value} locale={locale} width={1000} /></div>
            : null } }} />
        </div>
      </div>
    </article>
  );
}
