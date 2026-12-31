# 11 — Google Search Console Configuration Report

**Status:** **Pending Account Access** *(HTML verification files already deployed in repo)*

## What Was Verified in Repository / Live Production
- Two Google Search Console HTML verification files exist under `public/`:
  - `public/google0da6b5a1676f56f4.html`
  - `public/google5868cb49c9f746ad.html`
- Live sitemap is accessible: `https://www.madrastrails.in/sitemap.xml` → HTTP `200 OK`, `Content-Type: application/xml`, `111,003` bytes, **223 canonical URLs**.
- Live robots.txt is accessible: `https://www.madrastrails.in/robots.txt` → HTTP `200 OK`, `Content-Type: text/plain; charset=utf-8`.
- Preferred hostname redirect confirmed: `https://madrastrails.in/` → `308` → `https://www.madrastrails.in/`.

## Metrics Not Yet Available (Requires Authorized GSC Access)
- Total indexed vs. non-indexed pages: **Unavailable (GSC access required)**
- Exclusion reasons: **Unavailable**
- Impressions, clicks, CTR, average position: **Unavailable**
- Top queries & top pages: **Unavailable**
- Manual actions / Security issues / Field CWV: **Unavailable**

## Owner Action Checklist (After Deploying Latest Commit)
1. Open Google Search Console and verify a **Domain Property** (`madrastrails.in`) via DNS TXT record (recommended over URL-prefix properties, while keeping the existing HTML verification files intact).
2. Under **Sitemaps**, submit: `https://www.madrastrails.in/sitemap.xml`.
3. Use **URL Inspection** → **Request Indexing** for high-priority pages:
   - `https://www.madrastrails.in/`
   - `https://www.madrastrails.in/destinations`
   - `https://www.madrastrails.in/journeys`
   - `https://www.madrastrails.in/journeys?journey=CAT-0`
   - `https://www.madrastrails.in/holidays`
   - `https://www.madrastrails.in/services`
   - `https://www.madrastrails.in/travel-desk`
   - `https://www.madrastrails.in/plan`
4. Review **Enhancements / Structured Data**, **Page Indexing**, and **Core Web Vitals** 7–14 days after deployment.
5. Check **Security & Manual Actions** tabs are clean.
