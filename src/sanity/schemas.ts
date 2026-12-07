import { defineArrayMember, defineField, defineType } from "sanity";

const languages = [
  { name: "ka", title: "Georgian" },
  { name: "en", title: "English" },
] as const;

const localizedString = defineType({
  name: "localizedString",
  type: "object",
  fields: languages.map(({ name, title }) => defineField({ name, title, type: "string" })),
});

const localizedText = defineType({
  name: "localizedText",
  type: "object",
  fields: languages.map(({ name, title }) => defineField({ name, title, type: "text", rows: 3 })),
});

const archiveImage = defineType({
  name: "archiveImage",
  type: "image",
  options: { hotspot: true },
  fields: [defineField({ name: "alt", type: "localizedString", title: "Alt text" })],
});

const localizedBody = defineType({
  name: "localizedBody",
  type: "object",
  fields: languages.map(({ name, title }) => defineField({
    name,
    title,
    type: "array",
    of: [defineArrayMember({ type: "block" }), defineArrayMember({ type: "archiveImage" })],
  })),
});

function nameField(name: "name" | "title") {
  return defineField({
    name,
    type: "localizedString",
    validation: (rule) => rule.required().custom((value) => {
      const text = value as { ka?: string; en?: string } | undefined;
      return Boolean(text?.ka?.trim() || text?.en?.trim()) || "Enter a Georgian or English value.";
    }),
  });
}

function slugField(source: "name" | "title") {
  return defineField({
    name: "slug",
    type: "slug",
    description: "Stable URL identifier shared across languages.",
    options: {
      source: (doc) => {
        const text = doc[source] as { ka?: string; en?: string } | undefined;
        return text?.en?.trim() || text?.ka?.trim() || "";
      },
      slugify: (value) => value.normalize("NFC").toLowerCase()
        .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")
        .slice(0, 96)
        .replace(/^-|-$/g, ""),
    },
    validation: (rule) => rule.required(),
  });
}

function taxonomy(name: "club" | "league" | "category", title: string) {
  const fields = [nameField("name"), slugField("name")];
  return defineType({
    name,
    title,
    type: "document",
    fields: name === "club" ? fields : [
      ...fields,
      defineField({ name: "displayOrder", type: "number", validation: (rule) => rule.integer().min(0) }),
    ],
    preview: {
      select: { ka: "name.ka", en: "name.en" },
      prepare: ({ ka, en }) => ({ title: ka || en || title }),
    },
  });
}

const shirt = defineType({
  name: "shirt",
  title: "Shirt",
  type: "document",
  fields: [
    nameField("title"),
    slugField("title"),
    defineField({ name: "club", type: "reference", to: [{ type: "club" }] }),
    defineField({ name: "league", type: "reference", to: [{ type: "league" }], description: "League for this shirt's season." }),
    defineField({ name: "seasonStartYear", type: "number", validation: (rule) => rule.integer().min(1800).max(9999) }),
    defineField({
      name: "kitType",
      type: "string",
      options: { list: ["Home", "Away", "Third", "Goalkeeper", "Training", "Other"].map((title) => ({ title, value: title.toLowerCase() })) },
    }),
    defineField({ name: "brand", type: "string" }),
    defineField({ name: "signed", type: "boolean", initialValue: false }),
    defineField({ name: "special", type: "boolean", initialValue: false }),
    defineField({ name: "photos", type: "array", of: [defineArrayMember({ type: "archiveImage" })] }),
    defineField({ name: "story", type: "localizedBody" }),
  ],
  preview: {
    select: { ka: "title.ka", en: "title.en", season: "seasonStartYear", media: "photos.0" },
    prepare: ({ ka, en, season, media }) => ({ title: ka || en || "Untitled shirt", subtitle: season?.toString(), media }),
  },
});

const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  fields: [
    nameField("title"),
    slugField("title"),
    defineField({ name: "excerpt", type: "localizedText" }),
    defineField({
      name: "body",
      type: "localizedBody",
      validation: (rule) => rule.required().custom((value, context) => {
        const body = value as { ka?: unknown[]; en?: unknown[] } | undefined;
        const title = context.document?.title as { ka?: string; en?: string } | undefined;
        return languages.some(({ name }) => title?.[name]?.trim() && body?.[name]?.length)
          || "Add a title and body in the same language.";
      }),
    }),
    defineField({ name: "coverImage", type: "archiveImage" }),
    defineField({ name: "publishedAt", type: "datetime", initialValue: () => new Date().toISOString(), validation: (rule) => rule.required() }),
    defineField({ name: "category", type: "reference", to: [{ type: "category" }], validation: (rule) => rule.required() }),
    defineField({
      name: "format",
      type: "string",
      initialValue: "essay",
      options: { list: [
        { title: "Essay", value: "essay" },
        { title: "Review", value: "review" },
        { title: "Story", value: "story" },
        { title: "Shared article", value: "shared" },
      ] },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "sourceName", type: "string" }),
    defineField({ name: "sourceUrl", type: "url", validation: (rule) => rule.uri({ scheme: ["http", "https"] }).custom(
      (value, context) => context.document?.format !== "shared" || Boolean(value) || "Enter the original source URL.",
    ) }),
    defineField({ name: "relatedShirts", type: "array", of: [defineArrayMember({ type: "reference", to: [{ type: "shirt" }] })] }),
  ],
  preview: {
    select: { ka: "title.ka", en: "title.en", media: "coverImage" },
    prepare: ({ ka, en, media }) => ({ title: ka || en || "Untitled article", media }),
  },
});

export const schemaTypes = [
  shirt, taxonomy("club", "Club"), taxonomy("league", "League"), article, taxonomy("category", "Category"),
  localizedString, localizedText, localizedBody, archiveImage,
];
