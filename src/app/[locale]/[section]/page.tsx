import type { Metadata } from "next";
import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { localizedHref } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const sections = ["collection", "stats", "blog"] as const;
type Section = (typeof sections)[number];
type SectionProps = { params: Promise<{ locale: string; section: string }> };

function isSection(section: string): section is Section {
  return sections.some((name) => name === section);
}

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: SectionProps): Promise<Metadata> {
  const { locale, section } = await params;
  if (!isSection(section)) notFound();
  const t = await getTranslations({ locale, namespace: "Layout" });

  return { title: t(section), robots: { index: false } };
}

export default async function SectionPreview({ params }: SectionProps) {
  const { locale, section } = await params;
  if (!hasLocale(routing.locales, locale) || !isSection(section)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <section className="site-container flex flex-col items-start gap-4 py-14">
      <h1 className="text-4xl leading-tight font-extrabold md:text-5xl">{t(`Layout.${section}`)}</h1>
      <p className="text-lg leading-relaxed text-muted">{t(`Preview.${section}`)}</p>
      <Link href={localizedHref(locale)} className="inline-flex min-h-11 items-center font-bold text-forest hover:underline">
        {t("Layout.backHome")}
      </Link>
    </section>
  );
}
