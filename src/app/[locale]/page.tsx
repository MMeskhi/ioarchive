import Image from "next/image";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { localizedHref } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { localizedText } from "@/components/collection/copy";
import { getBlog } from "@/sanity/blog";
import { getCollection } from "@/sanity/collection";

const topics = ["film", "music", "marketing", "football", "communications"] as const;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const [{ shirts }, { articles }] = await Promise.all([getCollection(), getBlog(locale)]);
  const latestPosts = articles.slice(0, 3);

  return (
    <>
      <section className="site-container pt-11 pb-6 md:pt-18">
        <div className="flex max-w-190 flex-col gap-5">
          <p className="text-sm font-bold tracking-[0.08em] text-forest uppercase">{t("eyebrow")}</p>
          <h1 className="text-[clamp(2rem,5.5vw,3.75rem)] leading-[1.12] font-extrabold tracking-[-0.01em]">
            {t("title")}
          </h1>
          <p className="text-base leading-[1.7] text-muted sm:text-[1.1875rem]">{t("intro")}</p>
        </div>
      </section>
      <section className="site-container grid gap-4 pt-8 pb-4 min-[984px]:grid-cols-2">
        <Link
          href={localizedHref(locale, "/collection")}
          className="group flex min-h-78 flex-col justify-between gap-8 rounded-3xl bg-ink p-6 text-paper transition-transform hover:-translate-y-0.5 motion-reduce:transition-none md:min-h-90 md:p-9"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="font-display text-[clamp(4.75rem,12vw,7.5rem)] leading-[0.9] font-extrabold text-lime">
              {shirts.length}
            </span>
            <div aria-hidden="true" className="mr-[-0.5rem] flex w-2/5 max-w-50 justify-end">
              <Image className="h-auto w-[62%] shrink-0 rotate-[-8deg]" src="/brand/barcelona-shirt.svg" alt="" width={200} height={200} />
              <Image className="-ml-[18%] h-auto w-[62%] shrink-0 translate-y-3 rotate-[8deg]" src="/brand/arsenal-shirt.svg" alt="" width={200} height={200} />
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            <h2 className="text-[clamp(1.75rem,4vw,2.125rem)] leading-[1.2] font-extrabold">{t("collectionTitle")}</h2>
            <p className="max-w-115 text-[1.0625rem] leading-relaxed text-soft">{t("collectionIntro")}</p>
            <span className="mt-1.5 font-extrabold text-lime group-hover:underline">{t("open")} <span aria-hidden="true">→</span></span>
          </div>
        </Link>
        <Link
          href={localizedHref(locale, "/blog")}
          className="group flex min-h-78 flex-col justify-between gap-8 rounded-3xl border-2 border-ink p-[1.375rem] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none md:min-h-90 md:p-[2.125rem]"
        >
          <ul className="flex flex-wrap gap-2">
            {topics.map((topic) => (
              <li key={topic} className="rounded-full border-[1.5px] border-ink px-3.5 py-1.5 text-sm font-bold">
                {t(`topics.${topic}`)}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2.5">
            <h2 className="text-[clamp(1.75rem,4vw,2.125rem)] leading-[1.2] font-extrabold">{t("blogTitle")}</h2>
            <p className="text-[1.0625rem] leading-relaxed text-muted">{t("blogIntro")}</p>
            <span className="mt-1.5 font-extrabold text-forest group-hover:underline">{t("open")} <span aria-hidden="true">→</span></span>
          </div>
        </Link>
      </section>
      <section aria-labelledby="latest-writing" className="site-container pt-10 pb-16 md:pb-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <h2 id="latest-writing" className="text-[2rem] leading-tight font-extrabold">{t("latest")}</h2>
          <Link href={localizedHref(locale, "/blog")} className="inline-flex min-h-11 items-center gap-1 font-extrabold text-forest hover:underline">
            {t("allPosts")} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18.75rem),1fr))] gap-4">
          {latestPosts.length === 0 && <p className="text-muted">{t("noPosts")}</p>}
          {latestPosts.map((post) => (
            <article key={post.slug} className="flex flex-col gap-3.5 rounded-2xl border border-line bg-white p-6">
              {post.category && <span className="self-start rounded-full bg-tag px-3 py-1 text-[0.8125rem] font-bold text-forest">{localizedText(post.category.name, locale)}</span>}
              <h3 className="text-[1.375rem] leading-[1.3] font-extrabold"><Link className="hover:underline" href={localizedHref(locale, `/blog/${encodeURIComponent(post.slug)}`)}>{post.title}</Link></h3>
              {post.excerpt && <p className="leading-[1.65] text-muted">{post.excerpt}</p>}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
