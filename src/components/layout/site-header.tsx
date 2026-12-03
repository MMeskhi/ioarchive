"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { localizedHref } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { LanguageSwitcher } from "./language-switcher";

const sections = ["collection", "stats", "blog"] as const;

type IndicatorBounds = { x: number; y: number; width: number; height: number };

type SiteHeaderProps = {
  locale: Locale;
  navigationLabel: string;
  languageLabel: string;
  labels: Record<(typeof sections)[number], string>;
};

export function SiteHeader({ locale, navigationLabel, languageLabel, labels }: SiteHeaderProps) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState<IndicatorBounds>();
  const activeHref = sections
    .map((section) => localizedHref(locale, `/${section}`))
    .find((href) => pathname === href || pathname.startsWith(`${href}/`));

  useLayoutEffect(() => {
    const nav = navRef.current;
    const activeLink = nav?.querySelector<HTMLAnchorElement>("a[aria-current]");
    if (!nav || !activeLink) return;

    function measure(container: HTMLElement, link: HTMLAnchorElement) {
      const navBounds = container.getBoundingClientRect();
      const linkBounds = link.getBoundingClientRect();
      setIndicator({
        x: linkBounds.left - navBounds.left,
        y: linkBounds.top - navBounds.top,
        width: linkBounds.width,
        height: linkBounds.height,
      });
    }

    measure(nav, activeLink);
    const observer = new ResizeObserver(() => measure(nav, activeLink));
    observer.observe(nav);
    nav.querySelectorAll("a").forEach((link) => observer.observe(link));
    return () => observer.disconnect();
  }, [activeHref]);

  return (
    <header className="bg-ink text-paper">
      <div className="site-container flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3.5 md:gap-y-4">
        <Link href={localizedHref(locale)} className="flex min-h-11 items-center gap-3 rounded-sm">
          <Image src="/brand/mark.svg" alt="" width={36} height={28} />
          <span className="text-[1.375rem] leading-none tracking-[-0.01em]">
            <strong className="font-extrabold">ios</strong>archive
          </span>
        </Link>
        <nav
          ref={navRef}
          aria-label={navigationLabel}
          className="relative isolate order-3 flex w-full flex-wrap gap-x-1 md:order-none md:w-auto"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 rounded-full bg-lime motion-safe:transition-[transform,width,height,opacity] motion-safe:duration-[180ms] motion-safe:ease-out"
            style={{
              opacity: activeHref && indicator ? 1 : 0,
              width: indicator?.width,
              height: indicator?.height,
              transform: indicator ? `translate(${indicator.x}px, ${indicator.y}px)` : undefined,
            }}
          />
          {sections.map((section) => {
            const href = localizedHref(locale, `/${section}`);
            const isCurrentPage = pathname === href;
            const isCurrentSection = href === activeHref;
            return (
              <Link
                key={section}
                href={href}
                aria-current={isCurrentSection ? (isCurrentPage ? "page" : "location") : undefined}
                data-active={isCurrentSection}
                data-fallback={isCurrentSection && !indicator}
                className="relative inline-flex min-h-11 items-center rounded-full px-3 text-[0.9375rem] font-semibold data-[active=false]:hover:bg-paper/15 data-[active=true]:text-ink data-[fallback=true]:bg-lime md:px-5"
              >
                {labels[section]}
              </Link>
            );
          })}
        </nav>
        <LanguageSwitcher key={pathname} locale={locale} pathname={pathname} label={languageLabel} />
      </div>
    </header>
  );
}
