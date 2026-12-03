# iosarchive

A Georgian-first, bilingual personal blog and football shirt archive. The site covers the collection alongside writing on football, sports marketing, communications, film, and music.

## Run locally

Use Node.js 20.9 or later and npm.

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
| `src/app/[locale]/` | Public layout, homepage, and temporary section previews |
| `src/components/layout/` | Shared navigation and language switcher |
| `src/i18n/`, `src/proxy.ts` | Locale configuration, URL helpers, and Georgian default |
| `messages/` | Georgian and English interface copy and homepage sample content |
| `public/brand/` | Wordmark icon and shirt illustrations from the reference |
| `src/sanity/`, `sanity.config.ts` | Planned CMS schemas, queries, images, and Studio config |
| `src/app/admin/`, `src/app/api/revalidate/` | Planned Studio and signed webhook endpoints |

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

Update this log and mark its milestone complete after each step is verified.
