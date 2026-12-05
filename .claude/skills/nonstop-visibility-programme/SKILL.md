---
name: nonstop-visibility-programme
description: Use when a scheduled "nonstop programme tick" fires, or when the owner asks to keep gcoman.com SEO / AEO / GEO / AI-search visibility work going continuously ("never stop", "keep working on everything", "be visible all over the web") — picks the next item from docs/seo/nonstop-queue.md, does it with independent verification, records it, and re-queues
---

# Nonstop visibility programme (the driver)

## Goal (owner, 2026-11-27 and 2026-12-03)

#1 in every Middle East country, every product, every engine (Google, Bing, Maps, AI Overviews / AI Mode, ChatGPT, Perplexity, Gemini, Copilot), and more leads worldwide. **Protect Oman #1 first**: never risk the homepage, Oman pages, titles or URLs for a speculative gain.

This skill drives the others; it does not replace them:

| Need | Skill |
|---|---|
| Daily/weekly engine sweep, GSC, post-Publish checklist | `running-search-operations` |
| Head terms + AI engines scoreboard | `monitoring-search-visibility` |
| Plan items (`docs/seo/MASTER-PLAN.md`) | `number-one-plan` |
| GSC/GA4 deep dive when an alarm fires | `checking-seo-health` |
| Platform consistency (GBP, Bing Places, Wikidata, social) | `auditing-platform-presence` |
| After a build or Publish | `verifying-seo-pipeline` |

## Every tick (one item per tick, finished properly)

1. **State** (1 min): `git pull --rebase --autostash origin Develop`; `curl -sI https://gcoman.com/ | grep x-deployment-id`; `git rev-list --count origin/main..origin/Develop`; `uptime` (load > 8 → fewer e2e workers).
2. **Today's daily checks done?** Look for today's date in `docs/seo/visibility-ledger.md`. If missing → do `running-search-operations` steps 1–2 + the 13-cell GCC grid (`docs/seo/gcc-position-2026-11-27.md`) first. Sunday adds Bing. Never re-read Google twice in one day (≤25 requests/day).
3. **Pick** the first `open` row in `docs/seo/nonstop-queue.md` whose owner is Claude and whose dependency is met. Mark it `in progress`.
4. **Do it** with the pipeline for its type (below).
5. **Record**: queue row → `done` + commit hash; ledger row for any measurement; owner questions → next lettered section of `docs/seo/owner-questions-2026-11-17.md`; update the RESUME line in memory.
6. **Re-queue**: append the next rows the work revealed (e.g. an audit finds errors on a page outside its scope → new row). Keep the queue ≥ 10 open rows; refill from `npm run audit:product-content`, MASTER-PLAN, and the monthly checks below.
7. Report in ≤ 10 lines: what changed, what is verified, what waits on the owner.

## Pipelines by item type

| Type | Pipeline |
|---|---|
| **Product batch** (5 single substances, by GCC demand; skip `canonicalOverride`, blends, brand lubricants) | writer agent → independent fact-checker agent (gets the diff, not the writer's conclusions) → `tsc`, lint, `verify:ar-meta`, `verify:serp-titles`, `verify:sitemap-health` + hub/product e2e → commit → `sync:sitemap-lastmod` → `sync-ar-sitemap` → commit `-- public/sitemap.xml` → push Develop |
| **Page audit** (hubs, location pages, blog with numbers) | one independent reviewer agent, factual fixes only → same gates + the page's e2e → commit → push |
| **Measurement** (grid, Bing, Maps, AI engines, GSC, Bing WMT AI Performance) | `search-sweeper` agent, one at a time → ledger row (append-only) |
| **Technical** (live-page FAIL, schema, llms.txt, sitemap) | `verifying-seo-pipeline` diagnosis → fix → full gates → push |
| **Owner lever** (directory account, address, buyer links, review requests) | never do it; one concrete instruction in the report; keep it in the queue as `owner` |

Brief every writer/reviewer with the hard rules below; they are the reason the batches pass.

## Hard rules (each one cost a correction before)

- **Publish only on the owner's literal word "publish"** in this session. "Proceed", "continue", "do whatever is necessary" are not "publish".
- **GCC delivery = 2–5 business days through our own logistics network.** No routes, border crossings, ports, transit cities, same-day/next-day outside Oman. **Oman-internal delivery lines already on a page (same-day Muscat, next-day Sohar/Nizwa, 2–3 days Salalah/Duqm) stay** — they are local-ranking signals for the Oman #1; writers in batches 31–32 deleted them, don't.
- **No titles changed** (seoTitle, `<SEO title>`, h1) — retitling is on hold. Revert any writer that does it.
- **No new commercial claims**: stock, brands, origin (GCC Certificate of Origin only for GCC-made product; nitric lots are imported), certificates, registrations (JSRS = registration, not certification), bulk tankers, prices, "24 h quotes". Unsure → "ask with your quote". "CoA and SDS with every lot" is the existing site-wide line.
- **Real chemistry**: recompute every number; textbook values labelled "typical"; CAS / CLP / UN verified; Arabic numbers = English.
- **Hub readers**: Oilfield hub reads the `Packaging`/`Available` spec line; Fertilizers hub reads spec lines 1–2 + `Packaging`; Lab hub reads the first `purity|assay|grade|concentration|meets|type:` line + `Available:`; Arabic hub twins hardcode those strings — keep them in step.
- **Arabic `description` in products-ar.json is the lead of the /ar meta description** (ProductDetail appends a ~57-char CTA tail, cap 155). Keep it a one-line label of **≤95 characters**, or the tail drops and the snippet is cut with "…" (67 products regressed this way in batches 13–27, found 12-03). Always run `tests/e2e/product-seo-surface.spec.ts` after a product batch.
- **Never**: create accounts, sign in, submit listing forms, bulk FAQs, product × city pages, touch the homepage or the JSRS blog, edit `supabase/functions/mcp/index.ts` (generated).
- Chrome unresponsive → log `n/m`, do the non-browser items, retry later in the day. Google in-page fetch returning a JS-only page → read opened result pages instead (note it in the ledger).

## Monthly / weekly refill (add these to the queue when due)

- Weekly (Sunday): Bing 13-cell grid + Bing WMT AI Performance + GSC "Search generative AI features" report + AI engines (ChatGPT, Perplexity, AI Mode) for "best chemical suppliers in Oman", "chemical supplier UAE/Saudi Arabia", "nitric acid supplier Oman".
- Monthly (first Sunday): `monitoring-search-visibility full`, `audit:product-content`, `audit:internal-links` (after a build), GEO re-score, platform presence audit, competitor backlink comparison in Bing WMT.
- After every Publish: `running-search-operations` post-Publish checklist, then GSC indexing for new /ar export pages (inspect first, ≤ 25/day).

## Common mistakes

| Mistake | Fix |
|---|---|
| Doing a batch before today's checks | Step 2 first; a broken live page makes everything else moot |
| Writer and fact-checker are the same agent | Always two agents; the checker gets the diff, not the writer's report |
| Trusting a single reading | One reading is noise; act on two consecutive same-method readings |
| Leaving Develop far ahead of production | Say plainly in every report how many commits and which corrections wait on "publish" |
