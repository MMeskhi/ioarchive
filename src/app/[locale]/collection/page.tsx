import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Archive } from "@/components/collection/archive";
import { collectionCopy, localizedText } from "@/components/collection/copy";
import { localizedHref } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCollection } from "@/sanity/collection";
import { publicMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Layout" });
  return publicMetadata({ locale, path: "/collection", title: t("collection"), description: collectionCopy(locale).intro });
}

export default async function CollectionPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Layout");
  const { shirts, leagues } = await getCollection();
  const copy = collectionCopy(locale);
  const stories = shirts.filter((shirt) => shirt.stories?.includes(locale)).slice(0, 2);

  return (
    <div className="site-container py-14 md:pb-20">
      <h1 className="text-4xl font-extrabold md:text-5xl">{t("collection")}</h1>
      <p className="mt-3 mb-7 text-lg text-muted">{copy.intro}</p>
      <Archive shirts={shirts} leagues={leagues} locale={locale} />
      {stories.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-3xl font-extrabold">{copy.stories}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {stories.map((shirt) => (
              <Link key={shirt._id} href={localizedHref(locale, `/collection/${encodeURIComponent(shirt.slug)}#story`)}
                className="rounded-[20px] bg-ink p-8 text-xl font-extrabold text-lime hover:underline">
                {localizedText(shirt.title, locale)}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
