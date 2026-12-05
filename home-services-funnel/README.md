# Home Services Funnel (Lucid Construction)

Landing pages and quote funnel for pressure washing (pilot), HVAC, garage conversions, fence replacement and renovation.

- Edit `site.config.json` (brand, phone, area, form endpoint) and `services.json` (page copy).
- Build: `node build.js` writes static pages to `dist/`. No dependencies.
- Deploy: publish `dist/` to any static host.
- Funnel plan, ad copy, follow-up sequence and go-live checklist: `docs/FUNNEL.md`.

Until `formEndpoint` is set, the form tells visitors to call instead, so no lead is lost silently.
