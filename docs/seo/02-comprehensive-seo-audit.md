# 02 — Comprehensive Website SEO Audit

**Client:** MadrasTrails (`https://www.madrastrails.in`)  
**Prepared by:** LEGENDARY ONE — Technical SEO & Full-Stack Engineering  
**Audit Date:** 2026-12-31  
**Audit Source:** Live HTTP crawl (`https://www.madrastrails.in`, 28 representative URLs + 45 discovered internal links) + complete Next.js 16.5.0 source-code audit.

---

## Baseline Crawl Snapshot (Before Fixes)

| Metric | Live Value (Before) |
|---|---|
| Preferred Hostname Redirect | `https://madrastrails.in/` → `308` → `https://www.madrastrails.in/` (correct) |
| Core Indexable Routes Returning `200` | 14 / 14 |
| Parameterized Routes Tested Returning `200` | 8 / 8 |
| Legacy Slug Redirects (`/destinations/japan`, `/holidays/once-in-a-lifetime`, `/journeys/sri-lanka`) | `308` Permanent Redirect (correct) |
| Unknown Route HTTP Status (`/this-route-should-404-seo-audit`) | `404` (genuine 404, no soft 404) |
| Private Route Protection (`/team`, `/candy-preview`) | `503` / `401` (fail-closed) |
| Internal Links Discovered / Broken | 45 discovered / 0 broken |
| Pages with Valid JSON-LD (`application/ld+json`) | **0 / 22** (0%) |
| GA4 Script/Hit Allowed by Production CSP | **No — Blocked by CSP** |
| Pages with Duplicate `<h1>` (`h1 > 1`) | `/destinations` + all `/destinations?country=*` (`h1 = 2`) |
| Pages with Missing `<h1>` (`h1 = 0`) | Standalone `/services?service=*` (`h1 = 0`) |
| `<img>` Missing `alt` Attribute | 0 |
| Content Photos with Empty `alt=""` | `/holidays` (6 cards), `/experiences` (8 worlds + detail hero), fallback cinema `<img>` |
| Sitemap (`https://www.madrastrails.in/sitemap.xml`) | Upgraded in `d2c9905`: **223 URLs, 558 `<image:image>`, 5 `<video:video>`, 3,051 lines** |
| Robots (`https://www.madrastrails.in/robots.txt`) | Upgraded in `d2c9905`: **203 lines** via `app/robots.ts` |

---

## Master SEO Issue Register

| # | Issue | Affected URL(s) | Severity | Business Impact | Recommended Fix | Implementation Status |
|---|---|---|---|---|---|---|
| 1 | `Content-Security-Policy` omits `googletagmanager.com` and `google-analytics.com` | All public pages (`/:path*`) | **P0 — Critical** | GA4 (`G-WWXS4C9L5Q`) is silently blocked in production even after explicit user consent; zero analytics visibility | Update `lib/team/csp.mjs` with `allowAnalytics` flag (enabled on public routes, disabled on `/team`, `/itinerary`, `/api`) | **Completed — Awaiting Production Deployment** |
| 2 | Zero JSON-LD structured data anywhere on rendered public HTML (`app/schema.ts` unused) | All 223 public URLs | **P0 — Critical** | Weak entity clarity for Google Knowledge Graph, Maps/local understanding, and AI search engines | Build interconnected `@graph` (`TravelAgency`, `WebSite`, `WebPage`, `CollectionPage`, `AboutPage`, `ContactPage`, `TouristDestination`, `TouristTrip`, `Offer`, `Service`, `BreadcrumbList`) and inject via XSS-safe `<StructuredData />` | **Completed — Awaiting Production Deployment** |
| 3 | Sparse sitemap (originally 14 bare URLs, no `lastmod`, images, videos, or deep routes) | `/sitemap.xml` | **P1 — High Priority** | Poor discovery of 106 destinations, 73 journeys, 6 holiday styles, 8 experiences, 10 services, 4 seasons, 2 tools | Rebuild `app/sitemap.ts` from single-source catalogs (`lib/destinationCatalog.ts`, `lib/candyCatalog.ts`) | **Completed and Verified Live (`d2c9905`)** |
| 4 | Basic 10-line static `public/robots.txt` | `/robots.txt` | **P1 — High Priority** | No asset protection (`bank-qr`, `/images/team/`, `/images/archive/`), no parameter-waste rules, no crawler-group differentiation | Replace with dynamic `app/robots.ts` with search, AI citation, training opt-out, scraper, and `Clean-param` rules | **Completed and Verified Live (`d2c9905`)** |
| 5 | Canonical tags hardcoded to base paths on parameterized routes | `/destinations?country=*`, `/journeys?journey=*`, `/holidays?style=*`, `/experiences?experience=*`, `/services?service=*`, `/seasons?quarter=*`, `/travel-desk?tool=*` | **P1 — High Priority** | Google Search Console flags canonical mismatches on 209 sitemap URLs | Add `generateMetadata({ searchParams })` returning self-referencing canonicals and unique title/description/OG image | **Completed and Verified Live (`d2c9905`)** |
| 6 | Duplicate `<h1>` (`h1 = 2`) caused by loader overlay `<h1>World Loading.</h1>` | `/destinations` + 106 `/destinations?country=*` | **P1 — High Priority** | Dilutes primary heading signal and violates clean heading hierarchy | Change `<h1>` to `<p>` in `CandyDestinationLoading.tsx` preserving exact CSS styling | **Completed — Awaiting Production Deployment** |
| 7 | Missing `<h1>` (`h1 = 0`) on standalone service spotlight dialog | All 10 `/services?service=*` URLs | **P1 — High Priority** | Missing primary page topic heading for search engines and screen readers | Add `asHeading` prop to `ServiceDetails` in `ServicesComic.tsx`; style `.detailHead :is(h1,h2)` identically | **Completed — Awaiting Production Deployment** |
| 8 | Short/under-optimized titles and meta descriptions (`<100` chars on core pages, `197` chars on Japan) | `/`, `/our-story`, `/plan`, `/holidays`, `/journeys`, `/experiences`, `/seasons`, `/contact`, legal pages, `/destinations?country=*` | **P1 — High Priority** | Lower SERP click-through rate and awkward truncation | Rewrite core metadata for search intent (~50–60 char titles, ~140–160 char descriptions) and add `truncateDescription()` | **Completed — Awaiting Production Deployment** |
| 9 | Content photographs rendered with empty `alt=""` | `/holidays` (6 cards), `/experiences` (8 worlds + detail view), `CandyServiceCinema` fallback | **P1 — High Priority** | Loss of Google Image Search discovery and WCAG 1.1.1 non-text content gaps | Add descriptive, natural, non-stuffed `alt` text while keeping genuinely decorative icons as `alt=""` | **Completed — Awaiting Production Deployment** |
| 10 | GA4 misses query-param SPA `page_view`s, standard `generate_lead`, and direct contact clicks | Site-wide (`CandyAnalytics*.ts*`) | **P1 — High Priority** | Under-reports destination/journey interest and real conversion events (`tel:`, `mailto:`, `wa.me`, forms) | Track allowlisted query params in `safeLocation()` (zero PII), emit `generate_lead`, add delegated `contact_click` listener | **Completed — Awaiting Production Deployment** |
| 11 | Open Graph default image `public/images/madrastrails-og-v4.jpg` is `600×315` | Site-wide OG/Twitter default | **P2 — Medium Priority** | Smaller/softer previews on WhatsApp, LinkedIn, X, and Google Discover (1200×630 recommended) | Retain approved `v4` artwork (do not revert to legacy dark `v3` unasked); export a crisp `1200×630` version from original design file | **Pending Client Information (Design Source Asset)** |
| 12 | Missing `app/manifest.ts` (Web App Manifest) | `/manifest.webmanifest` | **P2 — Medium Priority** | Reduced PWA/mobile browser metadata completeness | Add `app/manifest.ts` matching `app/icon.png` (`512×512`) and `app/apple-icon.png` (`180×180`) | **Completed — Awaiting Production Deployment** |
| 13 | Default unbranded Next.js 404 page (19 words, zero nav links) | Any unknown URL | **P2 — Medium Priority** | Lost visitor recovery when mistyped/legacy links hit 404 | Add branded `app/not-found.tsx` keeping genuine HTTP `404` status and linking core routes | **Completed — Awaiting Production Deployment** |
| 14 | Limited footer cross-linking on `CandyRoom` subpages | `/destinations`, `/journeys`, `/holidays`, `/experiences`, `/services`, `/seasons`, `/our-story`, `/contact` | **P2 — Medium Priority** | Subpages lack sibling route links and legal policy links in their footer | Add compact, accessible `<nav aria-label="Site directory">` inside `CandyRoom.tsx` | **Completed — Awaiting Production Deployment** |
| 15 | No automated SEO regression check in repo | Development / CI workflow | **P2 — Medium Priority** | Future edits could reintroduce duplicate titles, missing canonicals, CSP blocks, or broken links | Create `scripts/seo-audit.mjs` (`npm run seo:audit`) validating sitemap, robots, headers, metadata, H1, JSON-LD, 404, and links | **Completed and Verified** |
| 16 | Raw `<img>` tags without explicit `width`/`height` in `seasons/page.tsx` | `/seasons` | **P2 — Medium Priority** | Potential ESLint warnings (`@next/next/no-img-element`) and minor layout shift risk if CSS changes | Migrate raw `<img>` tags to `next/image` inside fixed aspect containers during visual QA pass | **Recommended Future Work** |
| 17 | Heavy unused/legacy assets (`app/madrastrails-og-v2.jpg` 3.9 MB; legacy 8K textures/videos) | Repo size / build | **P3 — Enhancement** | Repository bloat (note: unused files in `app/` are not downloaded by visitors unless imported) | Audit and archive unused media files after client confirmation | **Recommended Future Work** |
| 18 | Open Graph locale set to `en_US` instead of `en_IN` | All public pages | **P3 — Enhancement** | Minor regional signal mismatch for Chennai / India audience | Update `openGraph.locale` to `en_IN` in `lib/publicMetadata.ts` | **Completed — Awaiting Production Deployment** |
| 19 | Missing `robots` `max-image-preview: large` directive | All public pages | **P3 — Enhancement** | Large-image preview eligibility for Google Discover and SERP thumbnails | Add `robots: { index: true, follow: true, googleBot: { 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } }` | **Completed — Awaiting Production Deployment** |
| 20 | Dedicated static slug pages (e.g., `/destinations/japan`, `/tour-packages/sri-lanka`) | Site architecture | **P3 — Enhancement** | Clean path slugs can offer even richer long-form content than query-param views | Optional future phase: migrate selected high-value pages from `?country=` / `?journey=` to dedicated rich routes with 308 redirects | **Recommended Future Work** |
