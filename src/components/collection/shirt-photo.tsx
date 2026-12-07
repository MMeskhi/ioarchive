import type { ArchiveImage } from "@/sanity/collection";
import type { Locale } from "@/i18n/routing";
import { localizedText } from "./copy";

export function ShirtPhoto({ image, locale, width = 640 }: { image: ArchiveImage; locale: Locale; width?: number }) {
  const url = new URL(image.url);
  url.searchParams.set("w", String(width));
  url.searchParams.set("auto", "format");
  return <img src={url.toString()} alt={localizedText(image.alt, locale)} loading="lazy" className="h-full w-full object-contain" />;
}
