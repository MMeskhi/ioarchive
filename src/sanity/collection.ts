import "server-only";

export type ArchiveImage = { url: string; alt?: Record<string, string> };
export type ArchiveName = { _id: string; name: Record<string, string> };
export type Shirt = {
  _id: string;
  slug: string;
  title: Record<string, string>;
  club?: ArchiveName;
  league?: ArchiveName;
  seasonStartYear?: number;
  kitType?: string;
  brand?: string;
  signed?: boolean;
  special?: boolean;
  photo?: ArchiveImage;
  stories?: string[];
};

const base = `_id, "slug": slug.current, title, club->{_id, name}, league->{_id, name},
  seasonStartYear, kitType, brand, signed, special`;

export async function archiveQuery<T>(query: string, params: Record<string, string> = {}, tag = "collection"): Promise<T | null> {
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  if (!project) return null;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  const url = new URL(`https://${project}.api.sanity.io/v2025-02-19/data/query/${encodeURIComponent(dataset)}`);
  url.searchParams.set("perspective", "published");
  url.searchParams.set("query", query);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(`$${key}`, JSON.stringify(value));
  const response = await fetch(url, { next: { revalidate: 300, tags: [tag] } });
  if (!response.ok) throw new Error(`Sanity query failed (${response.status})`);
  return (await response.json() as { result: T }).result;
}

export async function getCollection() {
  return await archiveQuery<{ shirts: Shirt[]; leagues: ArchiveName[] }>(`{
    "shirts": *[_type == "shirt" && defined(slug.current)] | order(_createdAt desc, _id){
      ${base}, "photo": photos[defined(asset)][0]{"url": asset->url, alt},
      "stories": select(count(story.ka) > 0 => ["ka"], []) + select(count(story.en) > 0 => ["en"], [])
    },
    "leagues": *[_type == "league"] | order(coalesce(displayOrder, 9999), name.en, name.ka){_id, name}
  }`) ?? { shirts: [], leagues: [] };
}

export type ShirtDetail = Shirt & { photos?: ArchiveImage[]; story?: import("next-sanity").PortableTextBlock[] };

export function getShirt(slug: string, locale: string) {
  return archiveQuery<ShirtDetail>(`*[_type == "shirt" && slug.current == $slug][0]{
    ${base}, "photos": photos[defined(asset)]{"url": asset->url, alt},
    "story": select($locale == "ka" => story.ka, story.en)[] {
      ..., _type == "archiveImage" => {"url": asset->url}
    }
  }`, { slug, locale });
}
