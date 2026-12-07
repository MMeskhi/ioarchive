import "@fontsource-variable/noto-sans-georgian";
import "@fontsource/barlow-condensed/latin-800.css";
import "./globals.css";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { routing } from "@/i18n/routing";
import { publicMetadata } from "@/lib/seo";

type LocaleProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    ...publicMetadata({ locale, title: "iosarchive", description: t("description") }),
    title: { default: "iosarchive", template: "%s | iosarchive" },
    description: t("description"),
    icons: { icon: "/brand/mark.svg" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleProps & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Layout");

  return (
    <html lang={locale}>
      <body className="flex min-h-screen flex-col bg-paper font-sans text-ink">
        <a
          href="#content"
          className="sr-only z-10 rounded bg-lime px-4 py-3 font-bold focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
        >
          {t("skip")}
        </a>
        <SiteHeader
          locale={locale}
          navigationLabel={t("mainNavigation")}
          languageLabel={t("language")}
          labels={{
            collection: t("collection"),
            stats: t("stats"),
            blog: t("blog"),
          }}
        />
        <main id="content" className="flex-1">{children}</main>
        <footer className="bg-ink text-paper">
          <div className="site-container py-8 text-sm leading-relaxed font-bold">© iosarchive</div>
        </footer>
      </body>
    </html>
  );
}
