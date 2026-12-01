# Claude Skills Tracker

Running list of Claude skills and tools to look into. Nothing here has been installed or run yet.

**Source:** Tony Takeda (@itstonytakeda), reel "10/10 Claude skills but they get increasingly more illegal" (Nov 30, 2026)
**Last updated:** 2026-12-01

## Status key

| Status | Meaning |
|---|---|
| `To review` | Captured, not looked at yet |
| `Reviewing` | Reading the repo / README |
| `Ready to try` | Reviewed, safe and worth trying |
| `In use` | Installed and working |
| `Parked` | Decided not to pursue for now |
| `Unavailable` | Source not public or gone |

## Summary

| # | Item | Type | Status | Next action |
|---|---|---|---|---|
| 1 | Watermark Remover | Standalone app | To review | Decide if needed; if yes, read README |
| 2 | Competitor Ad Spy (`competitive-ads-extractor`) | Claude skill | To review | Extract that one SKILL.md and save it alone |
| 3 | Reddit Buyer Hunter (`hand-raisers`) | Claude skill | To review | Note Bright Data requirement; pick first product |
| 4 | Digital Footprint Eraser (`identity-eraser`) | Claude skill | To review | Run discovery phase only, no removals yet |
| 5 | GeoSleuth | Claude skill | Unavailable | Search GitHub for alternatives |
| 6 | The Replica Skill | Skill pack (11) | To review | Pull all 11 skills (rest of note was cut off, see item) |

---

## 1. Watermark Remover

- **What it does:** Not a Claude skill. A standalone app that strips AI watermarks from text and images.
- **Source:** https://github.com/guillaumemeyer/watermarks-remover (~29.4k stars)
- **Status:** To review
- **Next action:** Decide whether I actually need it. If yes, review the README for how it runs.
- **Notes:**

## 2. Competitor Ad Spy

- **What it does:** Skill `competitive-ads-extractor`. Pulls a competitor's ads from the Facebook and LinkedIn ad libraries and analyses messaging, pain points and copy patterns.
- **Source:** https://github.com/ComposioHQ/awesome-claude-skills (the skill lives inside this list repo)
- **Status:** To review
- **Next action:** Extract just the `competitive-ads-extractor` SKILL.md and save it on its own.
- **Notes:**

## 3. Reddit Buyer Hunter

- **What it does:** Skill `hand-raisers`, trigger `/hand-raisers`. Finds this week's Reddit and forum posts where people publicly ask for what I sell, qualifies each one, checks the post's real date and how many answers it already has, and drafts a helpful reply. It never posts for me.
- **Source:** https://github.com/ToolMonsters/hand-raisers
- **Status:** To review
- **Requirements:** Bright Data MCP server (needs a Bright Data account / API key)
- **Next action:** Confirm Bright Data setup, and decide which product to point it at first.
- **First product to target:** _TBD_
- **Notes:**

## 4. Digital Footprint Eraser

- **What it does:** Skill `identity-eraser`. Removes my own personal info from people-search and data-broker sites (Whitepages, Spokeo, BeenVerified, TruePeopleSearch, etc.) by submitting each site's official opt-out. Works in my own browser and is scoped to my own data only.
- **Source:** https://github.com/AKCodez/identity-eraser
- **Status:** To review
- **Next action:** Run its discovery phase only, to see where I'm listed. Do not submit any removals until I've reviewed the results.
- **Notes:**

## 5. GeoSleuth

- **What it does:** Photo geolocation skill shown in the reel.
- **Source:** https://github.com/01dcircle/geo-sleuth (returns 404, not public)
- **Status:** Unavailable
- **Next action:** Search GitHub for alternatives under "geo-sleuth" or photo-geolocation Claude skills.
- **Notes:**

## 6. The Replica Skill

- **What it does:** A pack of 11 skills that clone an app clean-room style. Entry point `/replica-recon` reverse-engineers the target app into a recon map (screens, user flows, components, inferred data model, feature matrix). Then the architect, design, build, backend and test skills rebuild it.
- **Source:** https://github.com/Jakeschincariol/replica-skill (~11.1k stars)
- **Status:** To review
- **Next action:** Pull all 11 skills. _(Original note was cut off after "pull all 11"; finish this line.)_
- **Notes:**

---

## Adding new items

Copy this block, give it the next number, and add a row to the summary table:

```
## N. Name

- **What it does:**
- **Source:**
- **Status:** To review
- **Next action:**
- **Notes:**
```
