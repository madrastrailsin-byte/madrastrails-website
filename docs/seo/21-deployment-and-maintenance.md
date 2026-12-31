# 21 — Deployment & Maintenance Instructions

## Pre-Deployment Checklist
1. Confirm `NEXT_PUBLIC_CANDY_ANALYTICS=enabled` is set in Vercel **Production** environment variables (if GA4 collection should be active).
2. Confirm `npx tsc --noEmit`, `node --test tests/*.test.mjs`, `npm run build`, and `node scripts/seo-audit.mjs --local` all exit `0`.
3. Deploy `main` to Vercel Production (Vercel builds via `npx --yes pnpm@11.22.0 install --frozen-lockfile` and `next build`).

## Post-Deployment Verification (Day 0)
1. Run `npm run seo:audit` against `https://www.madrastrails.in` and confirm `errorsCount: 0`.
2. Inspect live headers on `/` to verify `Content-Security-Policy` includes `https://www.googletagmanager.com` and `https://*.google-analytics.com`.
3. Inspect live headers on `/team` / `/api/enquiries` to verify private routes still exclude analytics origins and keep `X-Robots-Tag: noindex, nofollow, noarchive`.
4. Test the floating **Mani** button on `/` to confirm the 3D companion loads cleanly on demand after clicking!
5. Validate `/`, `/destinations?country=japan`, `/journeys?journey=CAT-0`, and `/services?service=visas` in:
   - Google Rich Results Test
   - Schema Markup Validator (`validator.schema.org`)
6. Submit `https://www.madrastrails.in/sitemap.xml` in Google Search Console.
7. Run PageSpeed Insights (Mobile + Desktop) to confirm real post-deploy performance & start gathering CrUX field data.

## Ongoing Maintenance Rules
- **Adding a destination or journey:** Add it once in `lib/destinationCatalog.ts` or `CandyPublicCatalogue.ts`/`CandyExtraJourneys.ts` — `/sitemap.xml`, `generateMetadata()`, and JSON-LD update automatically.
- **Reviewing `CATALOG_DATES`:** Bump the corresponding ISO date in `lib/candyCatalog.ts` **only when content genuinely changes** (never use dynamic `new Date()` or future dates!).
- **Keeping visa/entry info accurate:** Update official sources and `reviewedOn` dates in `lib/visa-guide.ts` / `lib/visa-expansion.ts` quarterly.
- **Rollback safety:** Git backup branch `seo-backup-before-audit` points to `d2c9905` (exact pre-audit state).
