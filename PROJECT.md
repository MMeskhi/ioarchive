# iosarchive

A Georgian-first, bilingual personal blog and football shirt archive. The site covers the collection alongside writing on football, sports marketing, communications, film, and music.

## Run locally

Use Node.js 22.12 or later and npm.

```sh
npm ci
npm run dev
```

Open [Georgian](http://localhost:3000/ka) or [English](http://localhost:3000/en). Run `npm run typecheck` and `npm run build` before closing a milestone.

## Design and architecture

- The desktop reference is `iosarchive.htm`. Its companion export, `iosarchive – iosarchive.html`, includes the Collection, Stats, and Blog layouts. Both originals are on the Desktop outside this repository.
- Preserve the dark header and footer, off-white canvas, forest and lime accents, overlapping shirt illustrations, rounded panels, and editorial cards. Use Noto Sans Georgian for text and Barlow Condensed for display numbers.
- Next.js App Router, TypeScript, Tailwind CSS, and next-intl. Georgian is the default. Public URLs use `/ka` and `/en`. Studio and the webhook use unprefixed routes.
- Sanity will store published content and images. Keep translated editorial fields together with shared item facts and images. Each physical shirt counts once in the total, even when it appears in multiple sections.
- Serve statically generated public pages and revalidate on Sanity publish, update, or removal. Use GitHub for version control, Vercel Hobby for hosting, and Cloudflare for DNS. Target $0/month within the free tiers, excluding domain renewal.

## Repository map

| Path | Purpose |
| --- | --- |
| `src/app/[locale]/` | Homepage, collection, shirt details, stats, blog, and articles |
| `src/components/layout/` | Shared navigation and language switcher |
| `src/i18n/`, `src/proxy.ts` | Locale configuration, URL helpers, and Georgian default |
| `messages/` | Georgian and English interface copy and homepage sample content |
| `public/brand/` | Wordmark icon and shirt illustrations from the reference |
| `src/sanity/`, `sanity.config.ts` | CMS schemas and Studio config |
| `src/app/admin/` | Embedded Sanity Studio |
| `src/app/api/revalidate/` | Signed Sanity publishing webhook |

## Milestones

- [x] **1. Foundation and bilingual homepage.** Set up the app, shared layout, language switcher, and responsive homepage. Check both locales in the browser and build a production bundle.
- [ ] **2. Sanity and admin.** Embed authenticated Studio at `/admin`. Add the `shirt`, `club`, `league`, `article`, and `category` schemas, image uploads, and Portable Text. Verify publishing one shirt and one article.
- [ ] **3. Collection and stats.** Build expandable league, special, and signed sections, shareable filters, shirt detail pages, and featured stories. Derive totals, section counts, brand and club counts, oldest and newest shirts, and decades from published records.
- [ ] **4. Blog and SEO.** Build topic accordions and article pages for writing, reviews, stories, and shared articles with attribution. Connect homepage content to Sanity. Add canonical URLs, language alternates, social previews, and sitemap.
- [ ] **5. Deployment and publishing.** Connect GitHub to Vercel, configure Cloudflare DNS and the signed webhook, and verify publishing and removal in both languages without redeploying.

## Progress log

### Step 1 · Foundation and bilingual homepage

- Built the shared navigation, locale switcher, and homepage from the desktop reference. The shirt count and latest-writing cards use the mockup's sample content.
- Added localized preview pages for Collection, Stats, and Blog so the shared navigation works throughout this checkpoint. These previews are excluded from indexing.
- Verified the production build and TypeScript check. Chrome checks covered both locales at 320px, 375px, and 1360px, including navigation, language switching, font and image loading, and horizontal overflow.
- Added a sliding KA/EN indicator. Verified both directions on desktop and mobile, plus keyboard navigation with reduced motion.
- Added a sliding lime highlight for the main navigation. Verified that it follows the active section in both languages, realigns on resize, and moves instantly with reduced motion.
- The next step is the five Sanity schemas and the authenticated Studio at `/admin`.

### Step 2 · Sanity and admin

- Added the five content schemas, bilingual Portable Text, and image fields with localized alt text. Sanity manages sign-in and write permissions for the Studio at `/admin`.
- Verified that all five document schemas compile, the production build passes, and `/admin` and its nested routes show setup instructions before a project is connected.
- To connect the Studio, create or select a project in [Sanity Manage](https://www.sanity.io/manage). Set `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` in `.env.local`. The dataset defaults to `production`.
- In the project's API settings, add the local app origin (for example, `http://localhost:3000`) to CORS origins with credentials enabled. Restart the app, visit `/admin`, and sign in with a project account that can edit content.
- The live checkpoint is to publish a shirt and an article, including a photo and a rich-text body, using the connected Studio.

### Step 3 · Collection and stats

- Added bilingual collection accordions, shareable league, club, season, kit type, signed, and special filters, shirt detail pages with photos and rich-text stories, and the Stats page.
- Collection and stats read published Sanity records. Signed and special sections may overlap with league sections while the overall total counts each shirt once. Pages use a five-minute revalidation window before the publish webhook is added.
- The production build and route checks passed against the connected dataset. Queries also passed with sample data. The connected dataset returned no published shirts with a slug, so the live populated archive still needs verification.

### Step 4 · Blog and SEO

- Added localized category accordions and article pages for essays, reviews, stories, and shared articles with source attribution. Each language lists articles with a title and body in that language.
- The homepage now reads the published shirt count and the three latest articles in the current language from Sanity.
- Added canonical URLs, language alternates for available translations, social cards, `/robots.txt`, and `/sitemap.xml`. Set `NEXT_PUBLIC_SITE_URL` to the final public origin at deployment. Vercel's production hostname is used when that setting is absent on Vercel.
- Verified the production build against the connected dataset and tested article queries with sample data. The connected dataset did not return a publishable article in either language during the build.

### Step 5 · Deployment and publishing

The production build and local webhook checks passed. Valid signed shirt and category events invalidate the corresponding cache groups. Unsigned requests, invalid signatures, and unrelated document types are rejected. The build also generated both language versions of a published shirt detail page.

1. Import the GitHub repository in Vercel on the Hobby plan. Use the Next.js preset and Node.js 22 or later.
2. Set `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, and `SANITY_REVALIDATE_SECRET` in Vercel's Production environment. Use a randomly generated secret and keep it server-side. The first deployment can use its Vercel hostname.
3. For a custom domain, add it in Vercel, copy the exact DNS records Vercel requests into Cloudflare as DNS only, and wait for domain verification and HTTPS. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin and redeploy.
4. In Sanity Manage, allow the final HTTPS origin in CORS with credentials enabled so the deployed Studio can sign in at `/admin`.
5. Create a GROQ-powered Sanity webhook for the production dataset. Use POST to `https://<site>/api/revalidate`, select Create, Update, and Delete, keep draft and version events off, and set the same secret as in Vercel. Use the following filter and projection.

```groq
coalesce(after()._type, before()._type) in ["shirt", "club", "league", "article", "category"]
```

```groq
{"_type": coalesce(after()._type, before()._type)}
```

Check the webhook delivery log for a 200 response after publishing or removing a shirt and article. Confirm the affected public pages and sitemap refresh in both languages without a redeploy. Leave the five-minute cache window as a fallback.

Update this log and mark its milestone complete after each step is verified.
