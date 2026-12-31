# 13 — Core Web Vitals Before-and-After Report

**Tool:** Google Lighthouse (via local installed Chrome `--headless=new --no-sandbox --disable-gpu`)  
**Representative Page:** `/` (Homepage)  
**Measurement Conditions:**  
- **Before:** Measured live against `https://www.madrastrails.in/` (Vercel `bom1` edge, Brotli/HTTP2).  
- **After:** Measured uncontended against local production build `http://127.0.0.1:3099/` (`next start`, no edge Brotli CDN).  
- **Field Data (CrUX / Real Users):** **Unavailable** (requires Google Search Console / PageSpeed Insights real-user history).

---

## Root Cause Found & Fixed
Mobile Lighthouse revealed that **82.8% of initial homepage bytes (13.4 MB of 16.2 MB)** came from the **hidden** 3D Mani mascot mounting eagerly before the user clicked it:
- `/models/mani/candy-motion/albedo.png`: **9,197 KiB**
- `/models/mani/candy-motion/motion.bin`: **4,086 KiB**
- `/models/mani/candy-motion/mani-companion.gltf`: **139 KiB**

**Fix Implemented (`app/candy-preview/CandyManiPreview.tsx`):** Deferred mounting `<ManiStage />` until the user clicks the floating Mani button (`candy-mani:launch-v5`), reusing the existing `document.documentElement.dataset.candyManiRequested` hook in `useManiInteractions.ts`. Zero visual or interactive functionality removed.

---

## Measured Before-and-After Comparison

| Metric | Mobile Before (Live) | Mobile After (Local) | Mobile Delta | Desktop Before (Live) | Desktop After (Local) | Desktop Delta | Target |
|---|---:|---:|---:|---:|---:|---:|---|
| **Performance Score** | `61` | **`65`** | `+4` | `73` | **`91`** | **`+18`** | `90–100` |
| **Accessibility Score** | `100` | **`100`** | `0` | `100` | **`100`** | `0` | `90–100` |
| **Best Practices Score** | `100` | **`100`** | `0` | `100` | **`100`** | `0` | `90–100` |
| **SEO Score** | `100` | **`100`** | `0` | `100` | **`100`** | `0` | `90–100` |
| **LCP** | `2.9 s` | `3.3 s`* | `+0.4 s`* | `0.7 s` | `0.8 s`* | `+0.1 s`* | `≤ 2.5 s` |
| **FCP** | `1.7 s` | `2.0 s`* | `+0.3 s`* | `0.4 s` | `0.5 s`* | `+0.1 s`* | `≤ 1.8 s` |
| **CLS** | `0` | **`0`** | `0` | `0` | **`0`** | `0` | `≤ 0.1` |
| **TBT** | **`6,110 ms`** | **`1,240 ms`** | **`-4,870 ms (-79.7%)`** | **`660 ms`** | **`230 ms`** | **`-430 ms (-65.2%)`** | `≤ 200 ms` |
| **INP (Field)** | Unavailable | Unavailable | — | Unavailable | Unavailable | — | `≤ 200 ms` |
| **Speed Index** | `4.7 s` | **`3.9 s`** | **`-0.8 s`** | `1.5 s` | **`1.2 s`** | **`-0.3 s`** | Lower is better |
| **Total Page Weight** | **`16,217 KiB`** | **`2,785 KiB`** | **`-13,432 KiB (-82.8%)`** | **`16,364 KiB`** | **`2,941 KiB`** | **`-13,423 KiB (-82.0%)`** | Lower is better |
| **JS Transfer Size** | `521 KiB` | **`508 KiB`** | `-13 KiB` | `521 KiB` | **`508 KiB`** | `-13 KiB` | Lower is better |
| **TTFB** | `40 ms` | `10 ms` | Local loopback | `40 ms` | `10 ms` | Local loopback | `≤ 800 ms` |

*\*Local `next start` lacks Vercel edge Brotli compression/HTTP3 (for example, `CormorantGaramond` served at 324 KiB locally vs. 288 KiB on Vercel). Re-run PageSpeed Insights after deploying to Vercel Production for apples-to-apples live LCP & Mobile Performance.*

## Next Performance Opportunities (To Reach 90+ Mobile)
1. **Optimize remaining top homepage images:** `thailand.webp` (283 KB), `italy-amalfi-coast-optimized.webp` (263 KB), `leave-approved.webp` (150 KB) — verify responsive resizing & AVIF/WebP compression.
2. **Audit `CormorantGaramond.ttf` (288–324 KB):** Convert to subsetted `.woff2` (`latin` subset only — typically reduces TTF by 60–75%).
3. **Reduce mobile JS main-thread hydration cost (remaining `1,240 ms` TBT):** Profile `CandyMotion` / `CandyEditorialMotion` / `CandyStaticDoodles` SVG/animation work on low-end mobile CPU.
4. **Compress Mani textures (when clicked):** Convert `/models/mani/candy-motion/albedo.png` (9.2 MB) to WebP/resized KTX2/JPEG inside the GLTF when designer approves so Mani also launches instantaneously on mobile!
