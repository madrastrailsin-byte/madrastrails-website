# 14 — Indexability Matrix & Sitemap Report

## Live Sitemap Summary (`https://www.madrastrails.in/sitemap.xml`)
- **Total Lines:** 3,051
- **Total Size:** 111,003 bytes (~108 KiB; Google limit: 50 MiB)
- **Total `<url>` Entries:** **223** (Google limit: 50,000)
- **Total `<image:image>` Entries:** **558** (204 unique public files)
- **Total `<video:video>` Entries:** **5** (live homepage reel MP4s)
- **Duplicate URLs / Unescaped `&` / Missing Media / Private Leaks:** **0 / 0 / 0 / 0**

## Indexability Matrix

| URL Group | Count | HTTP Status | Robots / `X-Robots-Tag` | Canonical | In Sitemap? | Classification |
|---|---|---|---|---|---|---|
| Core Public Pages (`/`, `/destinations`, `/journeys`, `/holidays`, `/experiences`, `/services`, `/seasons`, `/travel-desk`, `/plan`, `/our-story`, `/contact`, 3 legal policies) | 14 | `200` | `index, follow` | Self-referencing HTTPS | Yes | **Indexable** |
| Destination Guides (`/destinations?country=<id>`) | 106 | `200` | `index, follow` | Self-referencing HTTPS | Yes | **Indexable** |
| Journey Itineraries (`/journeys?journey=<code>`) | 73 | `200` | `index, follow` | Self-referencing HTTPS | Yes | **Indexable** |
| Holiday Styles (`/holidays?style=<id>`) | 6 | `200` | `index, follow` | Self-referencing HTTPS | Yes | **Indexable** |
| Experience Worlds (`/experiences?experience=<key>`) | 8 | `200` | `index, follow` | Self-referencing HTTPS | Yes | **Indexable** |
| Service Spotlights (`/services?service=<id>`) | 10 | `200` | `index, follow` | Self-referencing HTTPS | Yes | **Indexable** |
| Seasonal Quarters (`/seasons?quarter=1..4`) | 4 | `200` | `index, follow` | Self-referencing HTTPS | Yes | **Indexable** |
| Travel Desk Tools (`/travel-desk?tool=visa|forex`) | 2 | `200` | `index, follow` | Self-referencing HTTPS | Yes | **Indexable** |
| Legacy Destination Slugs (`/destinations/<slug>`) | 65 | `308` | N/A (redirect) | Target `/destinations?country=<slug>` | No | **Redirected** |
| Legacy Holiday Slugs (`/holidays/<slug>`) | 6 | `308` | N/A (redirect) | Target `/holidays` / `/experiences` / `/seasons` | No | **Redirected** |
| Legacy Journey Slug (`/journeys/sri-lanka`) | 1 | `308` | N/A (redirect) | Target `/journeys?journey=CAT-0` | No | **Redirected** |
| Non-Canonical Form / Filter Variants (`/plan?*`, `/contact?*`, `from=`, `utm_*`) | N/A | `200` | `index, follow` | Base route canonical | No | **Duplicate / Consolidated** |
| Preview / Lab Routes (`/candy-preview/*`, `/our-story/preview`, `/plan/atelier`) | 15 | `401` | `noindex, nofollow, noarchive` | None | No | **Intentionally Non-Indexable** |
| Private Team / Customer / API Routes (`/team/*`, `/itinerary/*`, `/api/*`) | 28+ | `401`/`403`/`503` | `noindex, nofollow, noarchive` | None | No | **Intentionally Non-Indexable** |
| Unknown Routes | Any | `404` | `noindex, follow` | None | No | **Error (Genuine 404)** |

> **Important Technical Note on `robots.txt` vs `noindex`:** Blocking `/candy-preview` and `/itinerary/` in `robots.txt` keeps crawlers out of private/auth endpoints, which is good practice for fresh routes. However, if any URL inside those prefixes ever appeared in Google Search earlier, Googlebot cannot read `X-Robots-Tag: noindex` while blocked by `robots.txt` (though `401`/`403` auth stops indexing). Confirm zero legacy preview URLs appear in Search Console's Page Indexing report.

*Technical indexability does not guarantee Google indexing — confirm live index status in Google Search Console after submission.*
