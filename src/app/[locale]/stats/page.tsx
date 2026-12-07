import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { collectionCopy, localizedText, seasonLabel } from "@/components/collection/copy";
import { collectionSections } from "@/components/collection/sections";
import { routing } from "@/i18n/routing";
import { getCollection } from "@/sanity/collection";
import { publicMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Layout" });
  return publicMetadata({ locale, path: "/stats", title: t("stats"), description: collectionCopy(locale).statsIntro });
}

export default async function StatsPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Layout");
  const { shirts, leagues } = await getCollection();
  const copy = collectionCopy(locale);
  const sections = collectionSections(shirts, leagues, locale);
  const years = shirts.flatMap((shirt) => shirt.seasonStartYear ? [shirt.seasonStartYear] : []).sort((a, b) => a - b);
  const brands = new Set(shirts.map((shirt) => shirt.brand?.trim().toLowerCase()).filter(Boolean));
  const clubs = new Map<string, { name: string; count: number }>();
  for (const { club } of shirts) {
    if (!club) continue;
    clubs.set(club._id, { name: localizedText(club.name, locale), count: (clubs.get(club._id)?.count ?? 0) + 1 });
  }
  const mostCollected = Math.max(0, ...Array.from(clubs.values(), ({ count }) => count));
  const favorites = [...clubs.values()].filter(({ count }) => count === mostCollected).map(({ name }) => name).sort((a, b) => a.localeCompare(b, locale));
  const tiles = [
    [copy.topClub, favorites.join(", ") || "—"],
    [copy.brands, brands.size],
    [copy.oldest, years.length ? seasonLabel(years[0]) : "—"],
    [copy.newest, years.length ? seasonLabel(years[years.length - 1]) : "—"],
    [copy.signed, shirts.filter((shirt) => shirt.signed).length],
    [copy.decades, new Set(years.map((year) => Math.floor(year / 10))).size],
  ];

  return (
    <div className="site-container py-14 md:pb-20">
      <h1 className="text-4xl font-extrabold md:text-5xl">{t("stats")}</h1>
      <p className="mt-3 mb-7 text-lg text-muted">{copy.statsIntro}</p>
      <div className="mb-4 grid gap-4 md:grid-cols-[1fr_2fr]">
        <div className="flex flex-col justify-center rounded-[20px] bg-ink p-8 text-paper">
          <strong className="font-display text-[clamp(6rem,12vw,10rem)] leading-none text-lime">{shirts.length}</strong>
          <span className="text-xl font-bold">{copy.total}</span>
        </div>
        <section className="rounded-[20px] border border-line bg-white p-8">
          <h2 className="mb-5 text-xl font-extrabold">{copy.sections}</h2>
          <ul className="grid gap-4">
            {sections.map(({ id, name, shirts: group }) => (
              <li key={id}>
                <div className="mb-2 flex justify-between gap-3 font-bold"><span>{name}</span><span className="text-forest">{group.length}</span></div>
                <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-[#e6e3da]">
                  <div className="h-full rounded-full bg-forest" style={{ width: `${100 * group.length / shirts.length}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
        {tiles.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-white p-6">
            <dt className="text-sm font-semibold text-muted">{label}</dt>
            <dd className="mt-2 font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-tight font-extrabold text-forest">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
