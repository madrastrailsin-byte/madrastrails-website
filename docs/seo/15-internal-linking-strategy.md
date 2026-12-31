# 15 — Internal Linking Strategy

## Hub-and-Spoke Architecture

```text
                         / (Homepage Hub)
        ┌──────────┬──────────┼──────────┬──────────┐
        ▼          ▼          ▼          ▼          ▼
  /destinations /journeys /holidays /experiences /services
   (106 guides) (73 trips) (6 styles) (8 themes) (10 lanes)
        │          │          │          │          │
        └──────────┴─────┬────┴──────────┴──────────┘
                         ▼
         /seasons  ◄──►  /travel-desk  ──►  /plan (Conversion Hub)
                                              │
                         /our-story  ◄──►  /contact  ──► Legal Policies
```

## Improvements Implemented
1. **Added compact Site Directory `<nav aria-label="Site directory">` in `CandyRoom.tsx` footer:** Every subpage (`/destinations`, `/journeys`, `/holidays`, `/experiences`, `/services`, `/seasons`, `/our-story`, `/contact`) now links cleanly to all sibling core pages and the 3 legal policies — eliminating dead-end navigation and spreading link equity evenly across the domain.
2. **Branded `app/not-found.tsx`:** Recovers visitors hitting unknown URLs with links to 7 primary routes instead of leaving them on a bare Next.js error screen.
3. **Zero broken internal links:** Verified across all 45+ homepage/subpage links in live audit and enforced via `npm run seo:audit`.

## Ongoing Editorial Internal Linking Rules (Future Articles & Pages)
- Every **destination guide** should link to its matching **sample itinerary** (`/journeys?journey=...`), **visa reference** (`/travel-desk?tool=visa`), and **trip planner** (`/plan?destination=...`).
- Every **holiday style** card should link to `/plan?holiday=<style>` (already active) plus 2–3 matching sample itineraries.
- Every **blog / travel guide** published from the 90-day roadmap should link to **1 destination guide + 1 commercial itinerary + 1 utility tool (visa/forex) + `/plan`**.
- Use descriptive natural anchors (e.g., *"8-day Sri Lanka island itinerary"* rather than *"click here"*).
- Avoid over-stuffing footer menus with 100+ country links; link to the `/destinations` hub and let hub cards distribute authority naturally.
