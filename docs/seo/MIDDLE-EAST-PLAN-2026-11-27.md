# Number one across the Middle East: improvement plan (2026-11-27)

**Goal (owner, 11-27):** "In Oman we are number one; in all other Middle East countries we need to be number one" for chemical supply.
**Baseline:** `gcc-position-2026-11-27.md` (read today, after the November core update). Tracked as Phase 11 in `MASTER-PLAN.md`.

## 1. Where we stand today

| Market | Google "chemical suppliers in …" | Bing | Revenue product × country | Revenue (12 months, Zoho Books) |
|---|---|---|---|---|
| Oman | **#1** | #3 (omanchem, muscatchemical above) | — | HCl, caustic, chlorine lines |
| Saudi Arabia | not on page 1 (chemadd, afi, brenntag) | not on page 1 (ensun.io #2) | nitric acid: absent on both engines | **nitric acid ~OMR 151k** |
| UAE | not on page 1 (yellowpages-uae, atninfo, hakdubai) | not on page 1 | calcium hypochlorite: absent on both | **calcium hypochlorite (UAE + Bahrain) ~OMR 137k** |
| Bahrain | not on page 1 (safic-alcan, neochemicals.bh) | not on page 1 (LookChem #1) | calcium hypochlorite: **Bing #1**, Google absent | (with UAE) |
| Qatar | not on page 1 (deluxechemical, spacechem) | not on page 1 (ensun.io #1) | — | — |
| Kuwait | not on page 1 (aldorra, alsanea) | not on page 1 (ensun.io #1, #2) | — | — |
| "Middle East" / "GCC" | not on page 1 | not on page 1 (yellowpages-uae #1) | — | — |

## 2. Why we are #1 in Oman and nowhere else

1. **Google ranks local companies for "in <country>" searches.** Every #1 outside Oman has a street address and a Google Business Profile in that country. In Oman we have both (Maps #3–4 in Muscat, organic #1); in no other country do we have either.
2. **Directories hold the slots we can reach from Oman.** On Bing, ensun.io, LookChem, yellowpages-uae, Records Marine, chemnet/guidechem and bahrainyellow appear on page 1 in five of six countries. We are on none of them; the free sign-ups have been open since October.
3. **Authority.** Bing counts 1 referring domain for us, Google about 6; omanchem has 41. This caps every product ranking, in every country (`project_product_ranking_diagnosis`, `nitric-authority-gap`).
4. **Arabic.** Saudi and Kuwaiti top searches include Arabic phrases (صابون، بيكربونات الصوديوم، مطهر), but our export product pages (nitric Saudi Arabia, calcium hypochlorite UAE/Bahrain, caustic and HCl UAE/Saudi Arabia, nitric UAE/Qatar/Kuwait/Bahrain) have no indexable Arabic version.

The website is technically clean (77/77 live checks, prerendered, schema, hreflang). More English pages will not move these rankings. The work is off-site presence, authority, and Arabic for the export pages.

## 3. What "number one" means, and the targets

| Level | Target | Achievable from Oman? | When |
|---|---|---|---|
| T1 | Bing: our listing or our page on page 1 for "chemical suppliers in <country>" in all 5 GCC countries | yes (directories) | 30–60 days after the profiles go live |
| T2 | Google + Bing page 1 for revenue product × market: nitric acid Saudi Arabia, calcium hypochlorite UAE + Bahrain | yes (Arabic pages, links from buyers and principals, listings) | 60–120 days |
| T3 | AI engines (ChatGPT, Perplexity, Gemini, Copilot, AI Mode) name us for "<product> supplier <country>" prompts | yes (listings and entity data feed these) | 60–90 days |
| T4 | Google #1 for "chemical suppliers in UAE / Saudi Arabia" | **only with an in-country address** | 6–12 months after a profile exists |
| T5 | Bing Oman #3 → #1 | yes (same levers as T1) | 30–60 days |

## 4. Workstreams

### A. Directory and marketplace profiles (owner creates the account → Claude fills every field and asks before submitting)

| # | Site | Wins | Cost |
|---|---|---|---|
| A1 | ensun.io (claim / create free supplier profile) | Bing #1 Qatar, Kuwait; #2 Saudi; #4 Oman | free |
| A2 | LookChem (supplier + product listings: nitric 68%, calcium hypochlorite 65–70%, caustic, HCl) | Bing #1 Bahrain; page 1 Saudi, Kuwait, Oman | free |
| A3 | yellowpages-uae.com | Google #1 + Bing UAE, "Middle East", calcium hypochlorite UAE | free listing |
| A4 | Records Marine | Bing page 1 Qatar, Kuwait, Oman | free |
| A5 | Go4WorldBusiness (with product listings) | Google page 1 for "nitric acid supplier oman"; GCC trade buyers | free |
| A6 | bahrainyellow.com, qataroilandgasdirectory.com, chemnet / guidechem | Bahrain, Qatar, Kuwait page 1 | free / check |
| A7 | Bing Places (verify it went live), Apple Business Connect | Bing/Apple Maps | free |

The ready-to-paste text is in `product-citation-pack.md` (20 products) and the playbook artifact. The NAP must match the website exactly (+968 9277 2305).

### B. In-country presence (owner decision; the only route to T4)

- **Saudi Arabia (first: largest revenue):** a real address where a Google Business Profile can be verified: a distributor's or agent's office that lists us, a warehouse, or a branch/commercial registration. A virtual office breaks Google's rules and gets suspended; do not use one.
- **UAE (second):** the same, or a stockist/agent in Abu Dhabi or Jebel Ali.
- If a distributor exists: ask them to list "Global Chemicals LLC (Oman)" with a link on their website. That is also a referring domain (workstream C).

### C. Authority: links from real business relationships (owner gives contacts → Claude drafts each email)

| # | Source | Links to | Notes |
|---|---|---|---|
| C1 | The Saudi nitric buyers (Riyadh feed/food, Khobar petrochemical): approved-vendor page or case mention | `/chemical-supplier/nitric-acid-saudi-arabia` | strongest possible signal for T2 |
| C2 | UAE / Bahrain calcium hypochlorite buyers | `/chemical-supplier/calcium-hypochlorite-uae` / `-bahrain` | |
| C3 | Manufacturers whose products we supply: "distributors" page | product pages | high-authority domains |
| C4 | OCCI member directory, ISO certification body register | homepage | drafts in `earned-links-outreach-2026-10-25.md` |
| C5 | GCC vendor portals: QatarEnergy Mushtaryat, Bahrain Sijilat/Tender Board, Saudi Etimad/Aramco iSupplier, ADNOC | sales channel (most publish no links) | RFQs, not rankings; worth it for revenue |
| C6 | Trade press / exhibitions (ADIPEC, Big 5, WETEX, Saudi water & power events): exhibitor lists link the website | homepage | one listing per event attended |

### D. On the website (Claude, no owner input needed)

| # | Item | Done when |
|---|---|---|
| D1 | **Arabic versions of the 11 export product × country pages**: nitric acid Saudi Arabia first, then calcium hypochlorite UAE + Bahrain, caustic + HCl UAE/Saudi Arabia, nitric UAE/Qatar/Kuwait/Bahrain. Each: full Arabic body (not only meta), independent Arabic and technical review, `/ar` indexable, hreflang, sitemap | live, indexed |
| D2 | Request indexing for every export page and its Arabic twin; inspect first (Google fetch cap ~25/day) | all "Indexed" |
| D3 | Landed-cost facts on the export pages (GCC customs union origin, lead times, Incoterms): only facts the owner confirms | owner confirms → live |
| D4 | Product rewrites continue (old template → fact-checked, EN + AR), ordered by GCC demand: the epoxy, resin, sealant, detergent and urea pages first (Trends top terms in every GCC country), then GSC order | batches of 5 |
| D5 | Entity data: every new live listing URL added to Organization `sameAs` | each listing |
| D6 | Weekly GCC grid (the 13 cells in `gcc-position-2026-11-27.md`, Google + Bing) and monthly AI-engine prompts per country, appended to `visibility-ledger.md` | weekly |

### E. Measurement

- Weekly: the 13-cell GCC grid + Bing Oman; GSC clicks/impressions by country (UAE, KSA, Qatar, Kuwait, Bahrain); leads by country (Zoho CRM).
- Monthly: AI prompts per country; referring domains (Bing WMT, GSC Links); listing status.
- Leads are the real score: a ranking that brings no RFQ from that country is not the goal.

## 5. The next 30 days

| Week | Owner | Claude |
|---|---|---|
| 1 (from 11-27) | Create accounts: ensun.io, LookChem, yellowpages-uae (company Gmail, signed-in Chrome) | D1 nitric Saudi Arabia Arabic; fill A1–A3 as soon as accounts exist; batch 7 rewrites |
| 2 | Records Marine, Go4WorldBusiness; decide on Saudi presence (B) | D1 calcium hypochlorite UAE + Bahrain Arabic; D2 indexing |
| 3 | Send C1/C2 emails (Claude drafts) | D1 caustic + HCl Arabic; D4 epoxy/resin batch |
| 4 | Remaining directories (A6) | First weekly grid vs this baseline; report |

## 6. Decisions only the owner can make

1. Create the directory accounts in A1–A6 (this is the fastest change available).
2. Is an address in Saudi Arabia or the UAE possible (distributor, agent, warehouse, branch)?
3. Which customers and principals can be asked for a link (C1–C3)?
4. Confirm landed-cost facts for the export pages: lead times per country, Incoterms, GCC-origin certificate.
5. Which GCC events or vendor portals the company is already on.
6. Publish "from" price bands (or collect genuine customer reviews) for key products: Google shows product rich results only with `offers` or reviews; today 56 product pages are ineligible (GSC, 11-27).
7. Approve changing the homepage GCC FAQ from "3-7 business days" to 2–5 (homepage is on a do-not-touch hold).
