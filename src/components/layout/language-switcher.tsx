"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { localizedHref } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const slideDuration = 180;

type LanguageSwitcherProps = {
  locale: Locale;
  pathname: string;
  label: string;
};

export function LanguageSwitcher({ locale, pathname, label }: LanguageSwitcherProps) {
  const router = useRouter();
  const timer = useRef<number>(undefined);
  const [selected, setSelected] = useState(locale);
  const sectionPath = pathname.slice(locale.length + 1) || "/";

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div role="group" aria-label={label} className="relative isolate flex gap-1 rounded-full border border-paper/35 p-1">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-1 h-10 w-11 rounded-full bg-paper motion-safe:transition-transform motion-safe:ease-out"
        style={{
          transform: selected === routing.locales[0] ? "translateX(0)" : "translateX(calc(100% + 0.25rem))",
          transitionDuration: `${slideDuration}ms`,
        }}
      />
      {routing.locales.map((language) => {
        const href = localizedHref(language, sectionPath);
        return (
          <Link
            key={language}
            href={href}
            lang={language}
            hrefLang={language}
            aria-label={language === "ka" ? "ქართული" : "English"}
            aria-current={language === locale ? "true" : undefined}
            data-selected={language === selected}
            className="relative inline-flex min-h-10 min-w-11 items-center justify-center rounded-full text-sm font-bold uppercase hover:bg-paper/15 data-[selected=true]:text-ink"
            onNavigate={(event) => {
              window.clearTimeout(timer.current);
              if (language === locale) {
                event.preventDefault();
                setSelected(locale);
                return;
              }
              if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

              event.preventDefault();
              setSelected(language);
              // Finish the slide before the localized layout replaces the header.
              timer.current = window.setTimeout(() => router.push(href), slideDuration);
            }}
          >
            {language}
          </Link>
        );
      })}
    </div>
  );
}
