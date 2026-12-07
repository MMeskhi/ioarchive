import type { ArchiveName, Shirt } from "@/sanity/collection";
import type { Locale } from "@/i18n/routing";
import { collectionCopy, localizedText } from "./copy";

export function collectionSections(shirts: Shirt[], leagues: ArchiveName[], locale: Locale) {
  const copy = collectionCopy(locale);
  const sections = [
    ...leagues.map((league) => ({
      id: league._id,
      name: localizedText(league.name, locale),
      shirts: shirts.filter((shirt) => shirt.league?._id === league._id),
    })),
    { id: "other", name: copy.other, shirts: shirts.filter((shirt) => !shirt.league) },
    { id: "special", name: copy.special, shirts: shirts.filter((shirt) => shirt.special) },
    { id: "signed", name: copy.signed, shirts: shirts.filter((shirt) => shirt.signed) },
  ];
  return sections.filter((section) => section.shirts.length > 0);
}
