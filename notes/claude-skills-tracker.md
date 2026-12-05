# Claude Skills Tracker

Running list of Claude skills and tools to look into. Installed skills live in `.claude/skills/` in this repo (project skills, available in any Claude Code session opened here). Nothing has been run yet.

**Source:** Tony Takeda (@itstonytakeda), reel "10/10 Claude skills but they get increasingly more illegal" (Nov 30, 2026)
**Last updated:** 2026-12-05

## Status key

| Status | Meaning |
|---|---|
| `To review` | Captured, not looked at yet |
| `Reviewing` | Reading the repo / README |
| `Ready to try` | Reviewed, safe and worth trying |
| `Installed` | Copied into `.claude/skills/`, reviewed, not run yet |
| `In use` | Installed and working |
| `Parked` | Decided not to pursue for now |
| `Unavailable` | Source not public or gone |

## Summary

| # | Item | Type | Status | Next action |
|---|---|---|---|---|
| 1 | Watermark Remover | Plugin + app | Not installed | Hold: see item for why |
| 2 | Competitor Ad Spy (`competitive-ads-extractor`) | Claude skill | Installed | Try on one competitor |
| 3 | Reddit Buyer Hunter (`hand-raisers`) | Claude skill | Installed | Set up Bright Data MCP; pick first product |
| 4 | Digital Footprint Eraser (`identity-eraser`) | Claude skill | Installed | Run discovery phase only, no removals yet |
| 5 | GeoSleuth | Claude skill | Unavailable | Search GitHub for alternatives |
| 6 | The Replica Skill | Skill pack (11) | Installed | Finish the cut-off next step |
| 7 | Find Skills (`find-skills`) | Claude skill | Installed | Use it to search for more skills |

---

## 1. Watermark Remover

- **What it does:** Not a Claude skill. A standalone app that strips AI watermarks from text and images.
- **Source:** https://github.com/guillaumemeyer/watermarks-remover (~29.4k stars)
- **Status:** Not installed (held back on 2026-12-05)
- **Next action:** Decide whether I actually need it.
- **Notes:** Reviewed the repo. It's really a Claude Code plugin with a hook that runs after every file Claude writes and strips AI/C2PA provenance marks, plus a `stealer/` module for "watermark stealing" attacks. Its main job is making AI-generated content pass as unmarked/human-made, so it wasn't installed with the others.

## 2. Competitor Ad Spy

- **What it does:** Skill `competitive-ads-extractor`. Pulls a competitor's ads from the Facebook and LinkedIn ad libraries and analyses messaging, pain points and copy patterns.
- **Source:** https://github.com/ComposioHQ/awesome-claude-skills (the skill lives inside this list repo)
- **Status:** Installed at `.claude/skills/competitive-ads-extractor/` (just that skill, not the whole list repo)
- **Next action:** Try it on one competitor. Note: it needs browser access to the ad libraries to actually pull ads.
- **License:** No LICENSE file in the source repo; fine for personal use, check before redistributing.
- **Notes:**

## 3. Reddit Buyer Hunter

- **What it does:** Skill `hand-raisers`, trigger `/hand-raisers`. Finds this week's Reddit and forum posts where people publicly ask for what I sell, qualifies each one, checks the post's real date and how many answers it already has, and drafts a helpful reply. It never posts for me.
- **Source:** https://github.com/ToolMonsters/hand-raisers
- **Status:** Installed at `.claude/skills/hand-raisers/`
- **Requirements:** Bright Data MCP server (needs a Bright Data account / API key). Not set up yet, so the skill can't run until it is.
- **Next action:** Set up the Bright Data MCP server, and decide which product to point it at first.
- **First product to target:** _TBD_
- **Notes:**

## 4. Digital Footprint Eraser

- **What it does:** Skill `identity-eraser`. Removes my own personal info from people-search and data-broker sites (Whitepages, Spokeo, BeenVerified, TruePeopleSearch, etc.) by submitting each site's official opt-out. Works in my own browser and is scoped to my own data only.
- **Source:** https://github.com/AKCodez/identity-eraser
- **Status:** Installed at `.claude/skills/identity-eraser/` (with `references/site-playbooks.md`)
- **Requirements:** Claude in Chrome connected to my own browser, signed into my email. Won't work from a cloud session.
- **Next action:** Run its discovery phase only, to see where I'm listed. Do not submit any removals until I've reviewed the results.
- **Notes:** The skill tells Claude to run removals autonomously after discovery. When I run it, say up front: "discovery only, stop after the table". Never save my personal details in the repo.

## 5. GeoSleuth

- **What it does:** Photo geolocation skill shown in the reel.
- **Source:** https://github.com/01dcircle/geo-sleuth (returns 404, not public)
- **Status:** Unavailable
- **Next action:** Search GitHub for alternatives under "geo-sleuth" or photo-geolocation Claude skills.
- **Notes:**

## 6. The Replica Skill

- **What it does:** A pack of 11 skills that clone an app clean-room style. Entry point `/replica-recon` reverse-engineers the target app into a recon map (screens, user flows, components, inferred data model, feature matrix). Then the architect, design, build, backend and test skills rebuild it.
- **Source:** https://github.com/Jakeschincariol/replica-skill (~11.1k stars)
- **Status:** Installed, all 11: recon, architect, design, build, backend, test, diff, brand, entrepreneur, launch, deploy (in `.claude/skills/replica-*`)
- **Next action:** _(Original note was cut off after "pull all 11"; finish this line.)_
- **Notes:** Recon stays within public pages and my own account (no paywall bypass, decompiling or copying JS bundles). Helper scripts are Python stdlib only, no network calls.
- **Notes:**

## 7. Find Skills

- **What it does:** Skill `find-skills` from Vercel. Helps Claude search the open skills ecosystem (skills.sh and the `npx skills` CLI) when I ask "is there a skill for X", checks install counts and source reputation, and offers to install what it finds.
- **Source:** https://github.com/vercel-labs/skills (installed with `npx skills add vercel-labs/skills --skill find-skills`)
- **Status:** Installed at `.claude/skills/find-skills/`, version pinned in `skills-lock.json`
- **Next action:** Use it to look for more skills. Its instructions suggest global installs (`-g`), which won't persist in cloud sessions; ask for project installs instead.
- **Notes:** Not from the reel; added 2026-12-05. Run `npx skills update` to refresh it.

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
