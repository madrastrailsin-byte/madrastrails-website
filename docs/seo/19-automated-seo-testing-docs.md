# 19 — Automated SEO Quality Assurance Documentation

## Script Location
`scripts/seo-audit.mjs` (wired as `npm run seo:audit` in `package.json`)

## How Developers Run It

### 1. Fast Offline Build Check (After `npm run build`)
Validates `.next/server/app/sitemap.xml.body` and `.next/server/app/robots.txt.body` for:
- XML declaration & `<urlset>` structure
- Duplicate `<loc>` entries and unescaped XML characters
- Private route leaks and internal asset leaks (`bank-qr`, `/images/team/`, `/images/archive/`, etc.)
- Physical existence of every referenced image/video file under `public/`
- Required `Sitemap:`, `/team`, and `/api/` directives in `robots.txt`

```bash
node scripts/seo-audit.mjs --local
```

### 2. Full Live / Staging Crawl Audit
Validates sitemap, robots.txt, CSP GA4 allowlist, HTTP `200` status, `<title>` uniqueness/length, `<meta description>` uniqueness/length, exact self-referencing canonicals, single `<h1>` per page, `<img>` `alt` attributes, valid JSON-LD parsing, genuine `404` status on unknown routes, and zero broken internal links:

```bash
# Against production:
npm run seo:audit

# Against a local production server (npm run start):
npm run seo:audit -- --url=http://127.0.0.1:3000
```

## Recommended CI Integration
Run `node scripts/seo-audit.mjs --local` after `npm run build` in GitHub Actions / Vercel checks, and run `npm run seo:audit` as a post-deploy smoke test.
