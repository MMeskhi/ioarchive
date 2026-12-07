import Link from "next/link";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import { collectionCopy, localizedText, seasonLabel } from "@/components/collection/copy";
import { ShirtPhoto } from "@/components/collection/shirt-photo";
import { localizedHref } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCollection, getShirt } from "@/sanity/collection";
import { publicMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const { shirts } = await getCollection();
  return shirts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const shirt = await getShirt(slug, locale);
  if (!shirt) notFound();
  return publicMetadata({
    locale, path: `/collection/${encodeURIComponent(slug)}`, title: localizedText(shirt.title, locale),
    description: [localizedText(shirt.club?.name, locale), shirt.seasonStartYear && seasonLabel(shirt.seasonStartYear)].filter(Boolean).join(" · ") || collectionCopy(locale).intro,
    image: shirt.photos?.[0]?.url,
  });
}

export default async function ShirtPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const shirt = await getShirt(slug, locale);
  if (!shirt) notFound();
  const copy = collectionCopy(locale);
  const facts = [
    [copy.club, localizedText(shirt.club?.name, locale)],
    [copy.league, localizedText(shirt.league?.name, locale)],
    [copy.season, shirt.seasonStartYear && seasonLabel(shirt.seasonStartYear)],
    [copy.type, shirt.kitType && copy.kits[shirt.kitType as keyof typeof copy.kits]],
    [copy.brand, shirt.brand],
  ];

  return (
    <div className="site-container py-14 md:pb-20">
      <Link href={localizedHref(locale, "/collection")} className="font-bold text-forest hover:underline">{copy.back}</Link>
      <h1 className="my-5 text-4xl font-extrabold md:text-5xl">{localizedText(shirt.title, locale)}</h1>
      <dl className="mb-7 flex flex-wrap gap-x-8 gap-y-3">
        {facts.filter(([, value]) => value).map(([label, value]) => (
          <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="font-bold">{value}</dd></div>
        ))}
      </dl>
      {(shirt.signed || shirt.special) && <p className="mb-7 font-bold text-forest">{[shirt.signed && copy.signed, shirt.special && copy.special].filter(Boolean).join(" · ")}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {shirt.photos?.filter((photo) => photo.url).map((photo, index) => (
          <div key={index} className="aspect-square rounded-2xl bg-[#ece9e0] p-4"><ShirtPhoto image={photo} locale={locale} width={1000} /></div>
        ))}
      </div>
      {!!shirt.story?.length && (
        <section id="story" className="mt-10 max-w-190 space-y-4 leading-relaxed [&_a]:text-forest [&_a]:underline [&_h2]:text-2xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6">
          <h2 className="text-3xl font-extrabold">{copy.stories}</h2>
          <PortableText value={shirt.story} components={{ types: { archiveImage: ({ value }) => value.url
            ? <div className="aspect-[4/3] rounded-xl bg-[#ece9e0]"><ShirtPhoto image={value} locale={locale} /></div>
            : null } }} />
        </section>
      )}
    </div>
  );
}
