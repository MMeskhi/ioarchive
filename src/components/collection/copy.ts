import type { Locale } from "@/i18n/routing";

const en = {
  intro: "Explore the shirts by league, season, and kit type.",
  statsIntro: "The collection in numbers.",
  expand: "Expand all", collapse: "Collapse all", all: "All", reset: "Clear filters",
  league: "League", club: "Club", season: "Season", type: "Kit type", brand: "Brand",
  signed: "Signed shirts", special: "Special shirts", other: "Other shirts",
  empty: "No shirts match these filters.", stories: "Stories", back: "Back to collection",
  total: "Shirts in total", sections: "By section", topClub: "Most collected club",
  brands: "Number of brands", oldest: "Oldest shirt", newest: "Newest shirt", decades: "Decades covered",
  kits: { home: "Home", away: "Away", third: "Third", goalkeeper: "Goalkeeper", training: "Training", other: "Other" },
};

const ka: typeof en = {
  intro: "დაათვალიერე მაისურები ლიგის, სეზონისა და ფორმის ტიპის მიხედვით.",
  statsIntro: "კოლექცია ციფრებში.",
  expand: "ყველას გახსნა", collapse: "ყველას დაკეცვა", all: "ყველა", reset: "ფილტრების გასუფთავება",
  league: "ლიგა", club: "კლუბი", season: "სეზონი", type: "ფორმის ტიპი", brand: "ბრენდი",
  signed: "ხელმოწერილი მაისურები", special: "სპეშელ მაისურები", other: "სხვა მაისურები",
  empty: "ამ ფილტრებით მაისურები ვერ მოიძებნა.", stories: "ისტორიები", back: "კოლექციაში დაბრუნება",
  total: "მაისური სულ", sections: "სექციების მიხედვით", topClub: "ყველაზე ხშირი კლუბი",
  brands: "ბრენდების რაოდენობა", oldest: "ყველაზე ძველი მაისური", newest: "ყველაზე ახალი მაისური", decades: "ათწლეულების რაოდენობა",
  kits: { home: "საშინაო", away: "გასვლითი", third: "მესამე", goalkeeper: "მეკარის", training: "სავარჯიშო", other: "სხვა" },
};

export function collectionCopy(locale: Locale) {
  return locale === "ka" ? ka : en;
}

export function localizedText(value: Record<string, string> | undefined, locale: Locale) {
  return value?.[locale]?.trim() || value?.[locale === "ka" ? "en" : "ka"]?.trim() || "";
}

export function seasonLabel(year: number) {
  return `${year}–${String(year + 1).slice(-2)}`;
}
