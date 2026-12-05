# Home Services Funnel: pressure washing pilot

Status: STAGED. Nothing here is live, sent or spending money. Every ad launch and every outbound message is YELLOW (needs approval), and ad spend is RED.

## The funnel

```
Ad (Meta / Google Local Services / Google Search / Nextdoor)
  -> Landing page per service (UTM + click ID captured)
  -> 3-step quote form (service, property + ZIP + timeline, contact + consent)
  -> Thank-you page (conversion event)
  -> Lead posted to formEndpoint (later: Raven intake)
  -> Speed to lead: call within 5 minutes, text if no answer
  -> Quote sent, follow-up sequence until booked or closed out
  -> Job done -> review request -> referral and repeat offer (seasonal re-wash)
```

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Hub, links every service |
| `pressure-washing.html` | Pilot. All paid traffic for the pilot points here |
| `hvac.html`, `garage-conversion.html`, `fence-replacement.html`, `renovation.html` | Ready for later campaigns |
| `thank-you.html` | Conversion page, `noindex`, pixel hook placeholder |

Ad URLs must carry UTMs, for example:
`pressure-washing.html?utm_source=meta&utm_medium=paid&utm_campaign=pw-houston-house-wash&utm_content=before-after-1`

## Ad copy drafts (pressure washing)

**Meta, primary text options**
1. Your house is not that color. It is mildew. We soft wash siding and pressure wash driveways across Greater Houston. Free quote in about 30 seconds.
2. Driveway stains, green fences, black streaks on the roof. One visit, written price upfront. Tap for a free quote.
3. Selling, hosting, or just tired of looking at it? Get your home cleaned in a day. Free, no-obligation quote.

**Headlines:** Free Pressure Washing Quote / Soft Wash, No Damage / Driveway Looking Rough?
**Creative:** real before and after photos from completed jobs only. Do not use stock before and after images.

**Google Search (responsive search ad)**
- Headlines: Pressure Washing Houston / Free Quote Same Day / Soft Wash for Siding / Driveway and Patio Cleaning / Written Price Upfront
- Descriptions: House washing, driveways, decks and fences. Get a free quote in 30 seconds. / Low pressure soft wash for siding and roofs. Clear written price before we start.
- Starter keywords (phrase match): pressure washing near me, house washing houston, driveway cleaning, soft wash, power washing [city]

**Starting test budget (needs your approval):** suggest $20 to $30 a day on Meta for 7 days, one campaign, two ad sets (homeowners within service radius, broad), three creatives. Kill rule: pause an ad set if cost per lead exceeds $40 after $100 spent.

## Speed to lead and follow-up (drafts, sent only after approval or by a human)

| When | Channel | Message |
|---|---|---|
| Within 5 min | Call | Confirm the job, ask for photos, book a time or quote on the call |
| 5 min, no answer | SMS | Hi {name}, this is {rep} with Lucid Construction about your pressure washing quote. Can you text a couple of photos of the area? We can usually price it today. |
| Day 1 | Email | Your quote request: what we need to price it (photos, rough size), and a link to call |
| After quote, day 2 | SMS | Hi {name}, just checking you got your quote. Happy to answer anything or get you on the schedule. |
| After quote, day 5 | SMS | We have openings next week in {city}. Want me to hold a spot for you? |
| Day 14 | Email | Close the loop: still interested, or should we check back in the spring? |
| After job | SMS | Thanks for choosing us. If you are happy with it, a quick review would mean a lot: {review_link} |
| 6 months later | SMS | It has been about six months since your wash. Want to get on the schedule before {season}? |

Texting requires the consent checkbox on the form (included) and opt-out handling (reply STOP). Keep the consent record with the lead.

## What gets measured (Raven metric source for the pilot)

Per campaign and per week: spend, leads, cost per lead, contact rate, quotes sent, jobs booked, close rate, revenue, cost per booked job. Each lead carries `attribution` (utm_*, gclid, fbclid, landing page, referrer), so these can be computed per ad.

## Before going live (open items)

1. Real phone number and email in `site.config.json`.
2. Confirm license and insurance wording, then add it to `trustPoints`.
3. Choose where leads land (`formEndpoint`): Raven intake once built, or a stopgap (Zapier catch hook into a Google Sheet plus an instant SMS alert to you).
4. Domain and hosting (Render static site, Netlify or Cloudflare Pages all work: publish the `dist/` folder).
5. Real before and after photos for ads and the page.
6. Ad accounts and pixels (Meta, Google), then add conversion events on `thank-you.html`.
7. Confirm service area and cities.
8. Brand: keep everything under Lucid Construction, or give pressure washing its own name.
