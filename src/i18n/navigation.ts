import type { Locale } from "./routing";

export function localizedHref(locale: Locale, pathname = "/") {
  return pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
}
