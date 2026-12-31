# 09 — Image SEO & Media Optimization Report

## Verified Inventory & Audit Summary
- **Total files in `public/images/`:** 623
- **Total files in `public/videos/`:** 26 (5 actively rendered in homepage travel reel)
- **Public sitemap images:** **558 `<image:image>` references (204 unique public files)** — 0 missing, 0 private/internal leaks.
- **Public sitemap videos:** **5 `<video:video>` entries** — 0 missing.
- **Brand asset dimensions verified via `sharp`:**
  - `public/images/madras-trails-logo-small.webp`: `446×88` (9 KB) — used in JSON-LD `logo`
  - `public/images/brand/madrastrails-home-logo.png`: `2352×464` (103 KB)
  - `public/images/candy/madrastrails-footer-wax.webp`: `1655×372` (344 KB)
  - `public/images/candy/hero-camera-plane.webp`: `1400×1028` (254 KB) — hero LCP artwork (`loading="eager"`, `fetchPriority="high"`)
  - `public/images/madrastrails-og-v4.jpg`: **`600×315`** (130 KB) — active approved OG artwork *(recommend re-exporting at `1200×630` from master file)*
  - `public/images/madrastrails-og-v3.jpg`: `1200×630` (145 KB) — legacy dark artwork (not substituted)
  - `app/icon.png`: `512×512` PNG
  - `app/apple-icon.png`: `180×180` PNG

## Implemented Image SEO Fixes
1. Added descriptive `alt` text to all **6 holiday style photographs** in `app/candy-preview/holidays/page.tsx`.
2. Added descriptive `alt` text to all **8 experience theme cards + opened detail banner** in `app/candy-preview/experiences/ExperienceArcade.tsx`.
3. Added descriptive `alt` text to the fallback photo `<img>` in `app/candy-preview/CandyServiceCinema.tsx`.
4. Kept `alt=""` strictly on genuinely decorative/redundant assets (clay category icons, `aria-hidden` poster collages, button portrait thumbnails already paired with visible names, Mani decorative triggers).
5. Excluded internal/sensitive assets from Google Images via `app/robots.ts` and `isPublicAssetPath()`: `/images/team/`, `/images/archive/`, `madrastrails-bank-qr.png`, `madrastrails-invoice-logo.png`, `madrastrails-itinerary-watermark.png`, `itinerary-default-cover.jpg`, `/placeholder*`.
6. Deferred 9.2 MB `/models/mani/candy-motion/albedo.png` (+ 4.1 MB `motion.bin`) until user clicks the Mani floating button.

## Remaining Media Recommendations
- Export a crisp **`1200×630`** version of the approved `madrastrails-og-v4` design for sharper WhatsApp, LinkedIn, X, and Google Discover cards.
- Convert remaining raw `<img>` elements in `app/candy-preview/seasons/page.tsx` and `CandyServiceCinema.tsx` to `next/image` with explicit dimensions to eliminate the remaining ESLint warnings.
- Remove or archive unused legacy `app/madrastrails-og-v2.jpg` (3.9 MB) after confirming no external reference needs it.
