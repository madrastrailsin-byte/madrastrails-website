# 10 — Structured Data & Schema Markup Validation Report

**Date:** 2026-12-31  
**Implementation:** [app/schema.ts](file:///d:/projects/madrastrails-website-main/app/schema.ts) + XSS-safe [components/seo/StructuredData.tsx](file:///d:/projects/madrastrails-website-main/components/seo/StructuredData.tsx) (escapes `<` as `\u003c`).  
**Before State:** `0 / 22` public routes emitted `application/ld+json` (`app/schema.ts` was dead code).  
**After State (Verified on Local Production Build):** `21 / 21` audited routes emit **2 valid parsed JSON-LD `@graph` blocks** each (`0` parse errors, `0` fabricated fields).

---

## Verified Entities & Truthfulness Guarantee
- **Included (Verified):** `MadrasTrails`, `Geetha Devsingh, trading as MadrasTrails`, slogan `Travel Like A Local`, foundingDate `2026`, `#362, Eden Avenue, Mogappair, Chennai, Tamil Nadu, 600037, IN`, `+917891876918`, `info@madrastrails.in`, `446×88` logo (`madras-trails-logo-small.webp`), 4 official social profiles, `English`/`Tamil`, real service catalog, real day-by-day itinerary items, real indicative `INR` starting prices (`startingPrice > 0` only).
- **Deliberately Excluded (Unverified):** No fake `AggregateRating`, no fake `Review`, no unverified `openingHoursSpecification`, no guessed `geo` coordinates, no misleading `FAQPage` rich-result claims, no fake awards/certifications.

## Per-Route Schema Validation Matrix

| Route | JSON-LD Blocks | Verified `@type` Nodes | Parse Valid? |
|---|---:|---|---|
| `/` | 2 | `TravelAgency`, `WebSite`, `WebPage` | Yes |
| `/destinations` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/destinations?country=japan` | 2 | `TravelAgency`, `WebSite`, `TouristDestination`, `BreadcrumbList` | Yes |
| `/journeys` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/journeys?journey=CAT-0` | 2 | `TravelAgency`, `WebSite`, `TouristTrip` (+ `Offer` INR + `ItemList` days), `BreadcrumbList` | Yes |
| `/holidays` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/holidays?style=family` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/experiences` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/experiences?experience=wild` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/services` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/services?service=visas` | 2 | `TravelAgency`, `WebSite`, `Service`, `BreadcrumbList` | Yes |
| `/seasons` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/seasons?quarter=2` | 2 | `TravelAgency`, `WebSite`, `CollectionPage`, `BreadcrumbList` | Yes |
| `/travel-desk` | 2 | `TravelAgency`, `WebSite`, `WebPage`, `BreadcrumbList` | Yes |
| `/travel-desk?tool=forex` | 2 | `TravelAgency`, `WebSite`, `WebPage`, `BreadcrumbList` | Yes |
| `/plan` | 2 | `TravelAgency`, `WebSite`, `WebPage`, `BreadcrumbList` | Yes |
| `/our-story` | 2 | `TravelAgency`, `WebSite`, `AboutPage`, `BreadcrumbList` | Yes |
| `/contact` | 2 | `TravelAgency`, `WebSite`, `ContactPage`, `BreadcrumbList` | Yes |
| `/privacy-policy` | 2 | `TravelAgency`, `WebSite`, `WebPage`, `BreadcrumbList` | Yes |
| `/terms-and-conditions` | 2 | `TravelAgency`, `WebSite`, `WebPage`, `BreadcrumbList` | Yes |
| `/cancellation-and-refund-policy` | 2 | `TravelAgency`, `WebSite`, `WebPage`, `BreadcrumbList` | Yes |

## Pending External Tool Validation (Post-Deploy)
Run live URLs through **Google Rich Results Test** and **Schema Markup Validator (`validator.schema.org`)** immediately after deploying to Vercel Production. *(Valid Schema.org markup improves entity clarity and AI/search comprehension, but does not guarantee Google rich-result display.)*
