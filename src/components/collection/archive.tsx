"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ArchiveName, Shirt } from "@/sanity/collection";
import type { Locale } from "@/i18n/routing";
import { localizedHref } from "@/i18n/navigation";
import { collectionCopy, localizedText, seasonLabel } from "./copy";
import { collectionSections } from "./sections";
import { ShirtPhoto } from "./shirt-photo";

export function Archive({ shirts, leagues, locale }: { shirts: Shirt[]; leagues: ArchiveName[]; locale: Locale }) {
  const copy = collectionCopy(locale);
  const [filters, setFilters] = useState(() => new URLSearchParams());
  const groups = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const read = () => setFilters(new URLSearchParams(window.location.search));
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const options = [
    { key: "league", label: copy.league, values: leagues.map((league) => [league._id, localizedText(league.name, locale)]) },
    { key: "club", label: copy.club, values: [...new Map(shirts.flatMap(({ club }) => club ? [[club._id, localizedText(club.name, locale)] as const] : []))].sort((a, b) => a[1].localeCompare(b[1], locale)) },
    { key: "season", label: copy.season, values: [...new Set(shirts.flatMap((shirt) => shirt.seasonStartYear ? [shirt.seasonStartYear] : []))].sort((a, b) => b - a).map((year) => [String(year), seasonLabel(year)]) },
    { key: "type", label: copy.type, values: Object.entries(copy.kits) },
  ];
  const selected = (key: string) => filters.get(key) ?? "";
  const filtered = shirts.filter((shirt) =>
    (!selected("league") || shirt.league?._id === selected("league")) &&
    (!selected("club") || shirt.club?._id === selected("club")) &&
    (!selected("season") || String(shirt.seasonStartYear) === selected("season")) &&
    (!selected("type") || shirt.kitType === selected("type")) &&
    (selected("signed") !== "1" || shirt.signed) &&
    (selected("special") !== "1" || shirt.special));
  const sections = collectionSections(filtered, leagues, locale);

  function update(next: URLSearchParams) {
    const query = next.toString();
    window.history.pushState(null, "", query ? `?${query}` : window.location.pathname);
    setFilters(next);
    groups.current?.querySelectorAll("details").forEach((group) => { group.open = true; });
  }

  function change(key: string, value: string) {
    const next = new URLSearchParams(filters);
    if (value) next.set(key, value);
    else next.delete(key);
    update(next);
  }

  const control = "min-h-11 rounded-full border border-line bg-white px-4 font-semibold";
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end gap-3">
        {options.map(({ key, label, values }) => (
          <label key={key} className="grid gap-1 text-sm font-semibold">
            {label}
            <select className={control} value={selected(key)} onChange={(event) => change(key, event.target.value)}>
              <option value="">{copy.all}</option>
              {values.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
            </select>
          </label>
        ))}
        {(["signed", "special"] as const).map((key) => (
          <label key={key} className={`${control} inline-flex items-center gap-2 text-sm`}>
            <input type="checkbox" checked={selected(key) === "1"} onChange={(event) => change(key, event.target.checked ? "1" : "")} />
            {copy[key]}
          </label>
        ))}
        {filters.size > 0 && <button className={control} type="button" onClick={() => update(new URLSearchParams())}>{copy.reset}</button>}
      </div>
      {sections.length > 0 && (
        <div className="mb-4 flex flex-wrap justify-end gap-2">
          {[true, false].map((open) => (
            <button key={String(open)} type="button" className={control} onClick={() => {
              groups.current?.querySelectorAll("details").forEach((group) => { group.open = open; });
            }}>{open ? copy.expand : copy.collapse}</button>
          ))}
        </div>
      )}
      <div ref={groups} className="grid gap-3">
        {sections.map((section, index) => (
          <details key={section.id} open={index === 0 || filters.size > 0} className="overflow-hidden rounded-[18px] border border-line bg-white">
            <summary className="min-h-18 cursor-pointer px-6 py-5 text-xl font-extrabold hover:bg-paper">
              {section.name} <span className="ml-2 align-middle text-sm font-semibold text-muted">{section.shirts.length}</span>
            </summary>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,12.5rem),1fr))] gap-3.5 border-t border-line bg-[#faf9f5] p-4 sm:p-6">
              {section.shirts.map((shirt) => {
                const title = localizedText(shirt.title, locale);
                return (
                  <Link key={shirt._id} href={localizedHref(locale, `/collection/${encodeURIComponent(shirt.slug)}`)} className="group overflow-hidden rounded-xl border border-line bg-white">
                    <div className="aspect-square bg-[#ece9e0] p-3">
                      {shirt.photo?.url && <ShirtPhoto image={shirt.photo} locale={locale} width={480} />}
                    </div>
                    <div className="p-4">
                      <h2 className="font-extrabold group-hover:underline">{title}</h2>
                      <p className="text-sm text-muted">{[
                        localizedText(shirt.club?.name, locale),
                        shirt.seasonStartYear && seasonLabel(shirt.seasonStartYear),
                      ].filter(Boolean).join(" · ")}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </details>
        ))}
        {sections.length === 0 && <p role="status" className="py-6 text-muted">{copy.empty}</p>}
      </div>
    </>
  );
}
