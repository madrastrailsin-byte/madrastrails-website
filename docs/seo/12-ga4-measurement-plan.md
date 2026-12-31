# 12 — Google Analytics 4 Measurement Plan

**Existing GA4 Measurement ID:** `G-WWXS4C9L5Q` (in `app/candy-preview/CandyAnalytics.ts`)  
**Production Gate:** `process.env.NEXT_PUBLIC_CANDY_ANALYTICS === 'enabled'` (Vercel environment variable)  
**Consent Model:** Strictly opt-in (`consent default = denied` for `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`; updates `analytics_storage: 'granted'` only after clicking *Accept analytics*).  
**PII Protection:** Zero names, emails, phone numbers, passport data, or free-form notes are ever transmitted. `safeLocation()` strips all query parameters except an explicit non-PII allowlist (`country`, `journey`, `style`, `experience`, `service`, `quarter`, `tool`).

---

## Critical P0 Bug Fixed
Previously, `Content-Security-Policy` in `lib/team/csp.mjs` blocked `https://www.googletagmanager.com` and `https://*.google-analytics.com`. Even with consent granted and `NEXT_PUBLIC_CANDY_ANALYTICS=enabled`, GA4 could not load or transmit hits in production.  
**Fixed:** Public routes now allow exact GA4 origins while private routes (`/team`, `/itinerary`, `/api`) remain strictly zero-analytics CSP.

---

## Event Measurement Plan

| Event Name | Trigger | Parameters (No PII) | GA4 Key Event? | Business Purpose |
|---|---|---|---|---|
| `page_view` | Initial load + SPA `pathname` or allowlisted query param change | `page_location`, `page_referrer`, `page_title` | No | Accurate tracking of destination/journey/service views |
| `generate_lead` *(NEW — standard GA4)* | Callback form saved OR WhatsApp trip brief launched | `lead_source` (`callback_form` / `whatsapp_brief`), `currency: 'INR'`, `page_location` | **YES** | Primary organic lead & conversion KPI |
| `mt_callback_success` | Callback enquiry persisted via `/api/enquiries` | `page_location` | Yes (or consolidated into `generate_lead`) | Callback conversion funnel |
| `mt_whatsapp_handoff` | Trip brief submitted on `/plan` | `page_location` | Yes (or consolidated into `generate_lead`) | Custom itinerary brief funnel |
| `mt_contact_click` *(NEW)* | Click on any `tel:`, `mailto:`, or `wa.me` link | `selection` (`phone` / `email` / `whatsapp`), `page_location` | Recommended | Direct contact intent tracking |
| `mt_journey_view` | Selecting a journey itinerary card | `selection` (journey code), `page_location` | No | Package interest ranking |
| `mt_journey_search` | Filtering/searching journeys | `selection` (journey code), `page_location` | No | Demand discovery |
| `mt_journey_plan_click` | Clicking Plan CTA from a journey | `selection` (journey code), `page_location` | No | Itinerary-to-lead progression |
| `mt_experience_plan_click` | Clicking Plan CTA from an experience | `selection` (experience key), `page_location` | No | Theme interest |
| `mt_holiday_select` | Clicking holiday style → `/plan?holiday=` | `selection` (style id), `page_location` | No | Segment demand |
| `mt_season_select` | Clicking seasonal quarter link | `selection` (`1`–`4`), `page_location` | No | Seasonal demand |
| `mt_service_cta_click` | Clicking CTA on `/services` | `page_location` | No | Service funnel |

## Verification Steps *(Pending Production Deploy + Env Check)*
1. Confirm `NEXT_PUBLIC_CANDY_ANALYTICS=enabled` is set in Vercel **Production** environment variables.
2. Deploy latest commit so the updated CSP header goes live.
3. Open `https://www.madrastrails.in/`, click **Accept analytics**, and verify in DevTools Network that `gtag/js?id=G-WWXS4C9L5Q` returns `200` and `/g/collect` hits return `204` with zero CSP console errors.
4. Validate `page_view`, `mt_contact_click`, and `generate_lead` inside **GA4 DebugView** and **Realtime** reports.
5. Mark `generate_lead` as a **Key Event** in GA4 Admin and link GA4 ↔ Google Search Console.
