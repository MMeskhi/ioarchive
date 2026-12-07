import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { localizedText } from "@/components/collection/copy";
import { localizedHref } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { publicMetadata } from "@/lib/seo";
import { BlogGroups } from "@/components/blog/groups";
import { getBlog } from "@/sanity/blog";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Home" });
  return publicMetadata({ locale, path: "/blog", title: t("blogTitle"), description: t("blogIntro") });
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const { articles, categories } = await getBlog(locale);
  return (
    <div className="site-container py-14 md:pb-20">
      <h1 className="text-4xl font-extrabold md:text-5xl">{t("blogTitle")}</h1>
      <p className="mt-3 mb-7 text-lg text-muted">{t("blogIntro")}</p>
      {articles.length === 0 ? <p className="text-muted">{t("noPosts")}</p> : (
        <BlogGroups expand={locale === "ka" ? "ყველას გახსნა" : "Expand all"} collapse={locale === "ka" ? "ყველას დაკეცვა" : "Collapse all"}>
          {[...categories, { _id: "", name: { ka: "სხვა", en: "Other" } }].map((category) => {
            const posts = articles.filter((article) => (article.category?._id ?? "") === category._id);
            if (!posts.length) return null;
            return (
              <details key={category._id} open={posts[0].slug === articles[0].slug} className="overflow-hidden rounded-[18px] border border-line bg-white">
                <summary className="min-h-18 cursor-pointer px-6 py-5 text-xl font-extrabold hover:bg-paper">
                  {localizedText(category.name, locale)} <span className="ml-2 text-sm font-semibold text-muted">{posts.length}</span>
                </summary>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18.75rem),1fr))] gap-3.5 border-t border-line bg-[#faf9f5] p-4 sm:p-6">
                  {posts.map((post) => (
                    <article key={post.slug} className="rounded-xl border border-line bg-white p-6">
                      <h2 className="text-xl font-extrabold">
                        <Link href={localizedHref(locale, `/blog/${encodeURIComponent(post.slug)}`)} className="hover:underline">{post.title}</Link>
                      </h2>
                      {post.excerpt && <p className="mt-3 leading-relaxed text-muted">{post.excerpt}</p>}
                      {post.sourceName && <p className="mt-2 text-sm text-muted">{post.sourceName}</p>}
                    </article>
                  ))}
                </div>
              </details>
            );
          })}
        </BlogGroups>
      )}
    </div>
  );
}
