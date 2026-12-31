# 07 — Technical SEO Implementation Report

**Framework:** Next.js 16.5.0 (App Router, Turbopack), React 19, TypeScript 5.7.3  
**Hosting:** Vercel (`bom1` Mumbai edge observed, HTTPS + HSTS `max-age=63072000`)

## Implemented Technical Fixes

| Area | Change | File(s) |
|---|---|---|
| **CSP / Analytics Unblock (P0)** | Allowed `https://www.googletagmanager.com` in `script-src` and `https://www.google-analytics.com`, `https://*.google-analytics.com`, `https://*.analytics.google.com`, `https://www.googletagmanager.com` in `connect-src`/`img-src` **on public routes only**. Private `/team`, `/itinerary`, and `/api` routes explicitly pass `{ allowAnalytics: false }`. | `lib/team/csp.mjs`, `next.config.mjs`, `proxy.ts` |
| **Dynamic XML Sitemap (P1)** | Single-source catalog generating **223 real canonical URLs**, **558 `<image:image>` tags (204 unique)**, **5 `<video:video>` tags**, deterministic `lastmod`, `changefreq`, and `priority` (3,051 lines, 111 KB, static prerendered `○ /sitemap.xml`). | `app/sitemap.ts`, `lib/destinationCatalog.ts`, `lib/candyCatalog.ts` |
| **Robots Exclusion Standard (P1)** | Replaced static 10-line `public/robots.txt` with dynamic `app/robots.ts` (203 lines, `○ /robots.txt`), protecting private routes/assets, blocking parameter crawl-waste, supporting `SeznamBot` `Request-Rate` and `Yandex` `Clean-param`, allowing AI search citation crawlers, and opting out bulk AI training + aggressive scrapers. | `app/robots.ts` (removed `public/robots.txt`) |
| **Canonical Alignment (P1)** | Self-referencing absolute HTTPS canonicals on all 14 core routes and all 209 parameterized sitemap URLs; legacy slugs 308-redirect permanently to canonical targets. | `app/(sport)/*/page.tsx`, `lib/publicMetadata.ts` |
| **Rendering & SSR** | All 14 core routes and parameterized routes return complete SSR HTML (`h1`, copy, metadata, JSON-LD) directly on initial HTTP 200 response — search engines do not depend on client-side JS to discover titles, descriptions, headings, canonicals, or schema. | App Router Server Components |
| **Web App Manifest (P2)** | Added `app/manifest.ts` referencing verified `512×512` (`icon.png`) and `180×180` (`apple-icon.png`) icons and brand theme colors (`#0D4C5C`, `#071B24`). | `app/manifest.ts` |
| **Custom 404 Handling (P2)** | Added branded `app/not-found.tsx` preserving genuine HTTP `404` status (no soft 404s) with recovery navigation. | `app/not-found.tsx` |
| **Security & Privacy Regression** | All 54 existing security, auth, privacy, encryption, receipt, and enquiry unit tests pass untouched. | `tests/*.test.mjs` |
| **Deferred 3D WebGL Mascot (P0 CWV)** | Deferred mounting `ManiStage` (~13.4 MB `albedo.png` + `motion.bin` + `.gltf`) in `CandyManiPreview.tsx` until the user clicks the floating Mani button (`candy-mani:launch-v5`), using the author's existing `dataset.candyManiRequested` hook. | `app/candy-preview/CandyManiPreview.tsx` |

## Hostname & HTTPS Verification
- `https://madrastrails.in/` → `308 Permanent Redirect` → `https://www.madrastrails.in/`
- `Strict-Transport-Security: max-age=63072000`
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`
- Private routes (`/team`, `/itinerary`, `/api`) enforce `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: private, no-store, max-age=0`.
- Preview routes (`/candy-preview`, `/our-story/preview`, `/plan/atelier`) enforce HTTP `401` Basic Auth + `noindex, nofollow, noarchive`.
