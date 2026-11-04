# Stale-claim audit: web, copy, GTM and product skills

Audited 4 Nov 2026 in worktree `skill-audit-807de4` (main at 6b65b09). Read-only. All sources fetched live on 4 Nov 2026 unless a source date is given.

Scope: search-ready, social-sharing, landing-page, landing-copy, interface-design, ui-copy, readme, changelog, cold-outreach, fundraising, product-launch, product-spec, product-teardown, decision-doc, user-insights, who-to-sell-to. agent-instructions read for comparison only. remove-ai-slop excluded.

Copies: every root skill is byte-identical to `plugins-labs/skills/<name>`; `changelog` and `who-to-sell-to` identical to `plugin/skills/<name>`. Any fix must land in both places.

Status key: CURRENT (right today), STALE (wrong today), AGING (true but superseded, incomplete, or likely to bite soon), UNVERIFIABLE (no primary source reachable). "QUALITY gap" = volatile fact hardcoded with no date, source, or run-time verify instruction.

## Headline

The Aug 2026 rebuild stripped almost every hardcoded platform fact and replaced it with "verify live" instructions. Result: very few outright STALE lines in the repo skills. The real problems are:

1. Things that changed after the rebuild and are now missing or mis-framed (Google FAQ rich result removed, Search generative AI control, Google's AI optimization guide, Lighthouse Agentic Browsing, llms.txt v2).
2. Under-specification: cold-outreach, product-launch and fundraising now encode almost no current facts, so an agent without web access falls back to training data, which is exactly what QUALITY.md tries to prevent.
3. Uncited third-party attributions in who-to-sell-to.
4. Out of scope but load-bearing: the user's own installed copies in `~/.claude/skills/search-ready` and `~/.claude/skills/cold-email` are the pre-rebuild versions, and the search-ready one is STALE (see Adjacent findings).

---

## 1. search-ready

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "Do not add FAQ, HowTo, Product, Review, or Organization markup merely to earn a checklist point" (implies FAQ/HowTo can still earn a rich result when justified) | references/technical-seo.md:75 | AGING (mis-framed) | FAQ rich result stopped appearing 7 May 2026; Google removed the FAQ docs 15 Jun 2026. HowTo rich results were already gone (2023). Neither can earn a Google rich result today. Product/Review/Organization still documented. | https://developers.google.com/search/updates (entries 8 May 2026, 15 Jun 2026), checked 4 Nov 2026 |
| "Do not claim FAQPage, BlogPosting, HowTo, or BreadcrumbList is required for citation" | references/ai-search-workflow.md:57 | CURRENT | Google: "Structured data isn't required for generative AI search, and there's no special schema.org markup you need to add." | https://developers.google.com/search/docs/fundamentals/ai-optimization-guide (guide added 15 May 2026), 4 Nov 2026 |
| `llms.txt` is an "experimental convention... whose provider adoption may be unconfirmed" | references/ai-search-workflow.md:11, :59-67; SKILL.md:32 | AGING | Now product-specific and partly confirmed: Google Search says it does not use llms.txt and it has no ranking effect either way (doc note 15 Jun 2026). Chrome Lighthouse's experimental Agentic Browsing category checks llms.txt (404 = N/A, server error = flagged). Spec is now v2. "Unconfirmed" is no longer the right label; "not used by Google Search, audited by Lighthouse, used on demand by agents" is. | https://developers.google.com/search/docs/fundamentals/ai-optimization-guide ; https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt ; https://developer.chrome.com/docs/lighthouse/agentic-browsing/scoring ; all 4 Nov 2026 |
| Example llms.txt shape (H1, blockquote, H2 link lists) | references/ai-search-reference.md:31-49 | AGING | Still valid under v2 (H1 is the only required section). v2 adds: files at any subpath (`/docs/llms.txt` covers `/docs/`), `.md` alternates of pages, `rel="alternate" type="text/markdown"` and `rel="describedby"` link relations or HTTP `Link` headers, conventional `## Optional` section. Skill knows none of this. | https://llmstxt.org/ ("The /llms.txt file, v2"), 4 Nov 2026 |
| Crawler control is robots-only: "Fetch current official crawler documentation before naming user agents" | references/ai-search-workflow.md:16-32, :25; ai-search-reference.md:51-58 | CURRENT, but AGING by omission | Instruction is right and no user-agent list is frozen (good). Missing: Google's Search Console "Search generative AI control" (Settings > Search generative AI) excludes a site from AI Overviews, AI Mode and Discover gen-AI features; rolled out worldwide 31 Aug 2026. It does not affect training (Google-Extended still does) and is not a robots rule. The skill's crawler-policy record has no row for non-robots controls. | https://support.google.com/webmasters/answer/16908024 , 4 Nov 2026 |
| Measurement: logs, referrals, prompt samples, branded search, third-party tools | references/ai-search-workflow.md:75-85 | AGING by omission | Search Console now has a Generative AI performance report (AI Overviews, AI Mode, Discover) since Jun 2026. First-party measurement exists and should be the first evidence source. | https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports (Jun 2026); ai-optimization-guide, 4 Nov 2026 |
| Preview controls for AI features | (absent) | AGING by omission | Google documents `nosnippet`, `data-nosnippet`, `max-snippet`, `noindex` as the page-level controls for what appears in AI features. | https://developers.google.com/search/docs/appearance/ai-features (last updated 2025-12-10), 4 Nov 2026 |
| Agent readiness | (absent) | AGING by omission | Lighthouse Agentic Browsing (experimental, Chrome 150+) audits llms.txt, WebMCP tool registration, agent-relevant a11y tree, and CLS. Google's guide adds "agent-friendly website" guidance and names UCP. | developer.chrome.com links above, 4 Nov 2026 |
| Performance: "distinguish field data from lab data" (no thresholds named) | references/technical-seo.md:68; SKILL.md:63 | CURRENT | CWV: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 at p75. Skill names no numbers, so nothing to go stale. | https://web.dev/articles/vitals (last updated 31 Oct 2024), 4 Nov 2026 |
| Sitemap priority/changefreq not a substitute; "follow current docs for supported fields" | references/technical-seo.md:54 | CURRENT | Not re-fetched; phrasing defers to docs. | n/a |
| Description lists "social previews" as a search-ready job | SKILL.md:3, technical-seo.md:78 | n/a (overlap) | Duplicates social-sharing. See overlap section. | n/a |

QUALITY gaps: no URL list for the provider docs it tells the agent to fetch (OpenAI, Anthropic, Google, Perplexity, Apple), so a weaker agent searches blind. No "as of" date anywhere.

Quality note: evidence-class taxonomy (provider documented / open standard / experimental / speculation) and live-vs-repo separation are genuinely useful and not what a model does unprompted. Everything below that is generic. Google's own May 2026 guide now says most of what the skill says (no chunking, no special files, no forced FAQs), so the skill's edge must come from the 2026 specifics it lacks.

Recommendation: keep, targeted update. Effort M (half day): FAQ/HowTo line, llms.txt reclassification + v2 shape, Search generative AI control, Gen AI performance report, Lighthouse agentic audits, a dated "primary sources to fetch" table.

---

## 2. social-sharing

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| `og:image:width` 1200 / `og:image:height` 630 | SKILL.md:81-82 | CURRENT, QUALITY gap | LinkedIn: min 1200 x 627, 1.91:1, max 5 MB. 1200x630 meets it. Next.js docs use 1200x630 in examples. Hardcoded with no date or source. | https://www.linkedin.com/help/linkedin/answer/a521928 (page says "last updated 3 years ago"); https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image (last updated 9 Jul 2026), 4 Nov 2026 |
| `twitter:card` = `summary_large_image` | SKILL.md:84 | CURRENT / partly UNVERIFIABLE | Card type still valid. X's official card docs no longer resolve (docs.x.com card page 404). Last X-staff statement found: 2:1, min 300x157, max 4096x4096, < 5 MB, so 1200x630 is center-cropped. | https://docs.x.com/x-for-websites/cards/overview/summary-card-with-large-image (404 on 4 Nov 2026); https://devcommunity.x.com/t/twitter-card-summary-large-image/144086 (2020) |
| Next.js: `metadataBase`, `alternates.canonical`, `openGraph`, `twitter`, `generateMetadata`; "await asynchronous data" | SKILL.md:49 | CURRENT | All present in current docs. `params`/`searchParams` are Promises; `generateMetadata` streaming since v15.2. | https://nextjs.org/docs/app/api-reference/functions/generate-metadata , 4 Nov 2026 |
| No mention of `opengraph-image` / `twitter-image` file conventions or their limits | SKILL.md:41-56 | AGING by omission | File convention is the default path in App Router; build fails if `opengraph-image` > 8 MB or `twitter-image` > 5 MB; `params` is a Promise since v16.0.0. A skill that says "prefer metadataBase..." but skips the file convention steers agents to hand-rolled endpoints. | Next.js opengraph-image doc above, 4 Nov 2026 |
| "Do not assume one platform's fallback behavior is permanent" | SKILL.md:87 | CURRENT | Good hedge. | n/a |
| Consumers of og:image limited to social platforms | (implicit) | AGING by omission | Google uses both schema.org image markup and `og:image` to choose thumbnails in Search and Discover (doc change 2 Mar 2026). The og:image now affects search appearance, so a wrong or tiny og:image is a search issue too. | https://developers.google.com/search/updates (2 Mar 2026 entry), 4 Nov 2026 |

Quality note: route-contract framing, canonical/og:url normalization, fetching real image responses, not-found/permission metadata, and exhaustive vs representative coverage are non-obvious and useful. Keep.

Recommendation: keep. Effort S: date-stamp the 1200x630 block with sources, add file-convention branch, add Google thumbnail note, replace dead X doc reference with "validate by real share".

---

## 3. landing-page

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| LCP good threshold 2.5 s at p75, segmented by device | references/evidence.md:11 | CURRENT | Same on web.dev. | https://web.dev/articles/vitals ; https://web.dev/articles/optimize-lcp (last updated 31 Mar 2025), 4 Nov 2026 |
| WCAG 2.2 as normative standard | references/evidence.md:12 | CURRENT | W3C Recommendation 12 Dec 2024 is latest; W3C recommends 2.2 as conformance target. | https://www.w3.org/TR/WCAG22/ , 4 Nov 2026 |
| NN/g "how users read on the web" | references/evidence.md:9 | CURRENT (link resolves, 200) | Skill already flags percentages as historical. | URL checked 4 Nov 2026 |
| MECLABS research catalog PDF (2012) | references/evidence.md:10 | CURRENT (resolves, 200) but AGING | 14-year-old archive; skill correctly says not to generalize. | URL checked 4 Nov 2026 |
| GOV.UK user needs / design principles | references/evidence.md:7-8 | CURRENT (both 200) | | 4 Nov 2026 |
| Sources listed with no retrieval date | references/evidence.md:5-12 | QUALITY gap | Add "checked" dates. | n/a |

Quality note: the proof-by-claim table and "order sections by uncertainty" are good. Most of the rest (modes, verify list) is generic. Provenance paragraph (evidence.md:27) is useful.

Recommendation: merge with landing-copy (see overlaps). Effort S for staleness; M for merge.

---

## 4. landing-copy

No volatile claims found. Everything is method (claim ledger, swap test, experiment design). Status: CURRENT.

Quality note: swap test and claim/proof ledger are useful but overlap landing-page architecture.md almost line for line in intent. A frontier model writes passable landing copy unprompted; the value here is the restraint rules (no invented proof, no predicted lift).

Recommendation: merge into landing-page as a copy/positioning mode with `claim-first.md` and `guide.md` as references. Effort M.

---

## 5. interface-design

Only volatile reference: `prefers-reduced-motion` (SKILL.md:96), CURRENT. No WCAG version, no Tailwind, no framework API. Status: CURRENT.

Quality note: the most generic skill in the set. Every bullet is what a current frontier model already does when asked to build UI, and it competes with installed `frontend-design`, `better-*`, `emil-design-eng`. It deliberately removes any opinion ("Do not force lowercase... novelty is not a goal"), which leaves nothing a model would not produce. QUALITY.md: "should change how an agent works, not merely remind it."

Recommendation: rewrite with real judgment (specific density/hierarchy heuristics, state-matrix enforcement, measured verification) or drop. Effort L.

---

## 6. ui-copy

No volatile claims. CURRENT.

Quality note: state taxonomy (filtered-zero vs first-use vs no-permission vs sync delay), "state cause only when known", ICU plural/select and concatenation rules, and the copy manifest are non-obvious enough to keep. Distinct from landing-copy (product UI vs marketing).

Recommendation: keep. No fix needed.

---

## 7. readme

No volatile claims. CURRENT.

Quality note: command verification labels (executed / partially / documented / unavailable) and "accuracy before promotion" are good. Shares the same verification taxonomy as agent-instructions (agent-instructions/SKILL.md:61-66), which is fine since readers differ (humans adopting vs agents operating).

Recommendation: keep. Optionally share one reference for command-verification labels with agent-instructions. Effort S.

---

## 8. changelog

No volatile claims (git commands at SKILL.md:27-31, 61-65 are stable). CURRENT.

Quality note: unique-file counting (`sort -u`), "release status vs merged", and refusing to pad item count are useful. Note the user's locally installed `~/.claude/skills/changelog` is the old "weekly Twitter card" version; the repo version is broader.

Recommendation: keep.

---

## 9. cold-outreach

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "Check sender identity, authentication, list provenance, suppression handling, required identification/opt-out language..." with no thresholds | SKILL.md:28; references/single-email-workflow.md:46-48 | CURRENT but under-specified | Gmail (personal accounts): all senders need SPF or DKIM, PTR, TLS, RFC 5322, spam rate < 0.3% (aim < 0.1%). 5,000+/day to Gmail: SPF and DKIM, DMARC (p=none ok) with alignment, one-click unsubscribe (RFC 8058 `List-Unsubscribe-Post`) for marketing/subscribed mail, honor within 48 h. Enforcement ramped up from Nov 2025 (temp and permanent rejections). Yahoo: same 0.3%, RFC 8058 POST "highly recommended", honor within 2 days. Outlook.com: >5,000/day must pass SPF, DKIM, DMARC; from 5 May 2025 non-compliant mail is rejected with `550 5.7.515` (changed from junk-first in the 29 Apr 2025 update). None of this is in the skill. | https://support.google.com/mail/answer/81126 ; https://support.google.com/a/answer/14229414 ; https://senders.yahooinc.com/best-practices/ ; https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730 ; all 4 Nov 2026 |
| "Open tracking can be unreliable and privacy-invasive" | references/sequence-workflow.md:51; single-email-workflow.md:48 | CURRENT | Still true (Apple Mail Privacy Protection etc.). Not re-fetched. | n/a |
| "Connection request: accurate reason to connect" (no LinkedIn limits stated) | references/sequence-reference.md:51 | CURRENT (no claim) | LinkedIn limits are not stated, so nothing stale; equally nothing useful. | n/a |
| "Any timing, benchmark, deliverability, or legal claim is sourced and dated" | SKILL.md:59 | CURRENT, but the skill gives the agent no sources to date | QUALITY.md says "date and cite... or require live verification". It requires verification but names no provider pages, so verification depends on the agent knowing where to look. | n/a |

Quality note: post-rebuild this is a generic, polite outreach checklist. The pre-rebuild `cold-email` the user still runs locally (`~/.claude/skills/cold-email/SKILL.md:27`: "under 0.1% (Gmail hard limit is 0.3%)") carried the concrete thresholds the repo version deleted, and those thresholds are still correct today. The rebuild removed the part a frontier model gets wrong (exact sender rules) and kept the part it gets right (be specific, one ask).

Recommendation: rewrite the deliverability section as a dated table (Gmail / Yahoo / Outlook.com, each row with source URL and "checked" date, plus a re-verify-at-run-time line). Effort S.

---

## 10. fundraising

No hardcoded SAFE/YC/valuation facts. Status: CURRENT (no claims).

For reference, current facts the skill could carry dated: YC standard deal is $500k ($125k post-money SAFE for 7% + $375k uncapped MFN SAFE), pro rata via YC Agreement; YC invests in US, Canada, Cayman, Singapore corporations; post-money SAFE standard since 2018; YC now runs a free "Send a SAFE" tool and CLI for US companies. Source: https://www.ycombinator.com/deal and https://www.ycombinator.com/safe , 4 Nov 2026.

Quality note: "partnership-summary test", claim-to-evidence mapping and the risk map are useful but standard advice. Round planning mentions dilution with no SAFE stacking/post-money math, which is where founders actually make expensive mistakes.

Recommendation: keep; add a dated SAFE/dilution reference. Effort S-M.

---

## 11. product-launch

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "Do not claim to know ranking weights, vote thresholds, 'best' launch days, or premium-account boosts unless a current official source documents them" | references/launch-strategy.md:59 | CURRENT | Correct restraint. Product Hunt help (updated week of 1 Nov 2026): personal account required (company accounts cannot post), new accounts need access to post, "You don't need a hunter. We recommend posting your own product." None of this is in the skill. | https://help.producthunt.com/en/articles/479557-how-to-post-a-product (updated ~1 Nov 2026), 4 Nov 2026. producthunt.com/launch bot-blocked. |
| Waitlist: verified sending domain, "current provider guidance", opt-out controls | references/waitlist-implementation.md:66-74 | CURRENT | Same sender rules as cold-outreach apply to confirmation and launch email blasts; skill defers. | as above |

Quality note: the waitlist reference is the strongest non-obvious content in the GTM set (hash-only tokens, no check-then-insert, generic response to prevent enumeration, CSV formula injection, referral idempotency). The strategy half is generic.

Recommendation: keep. Effort S to add a dated "platform facts checked" block (PH posting rules) with re-verify line.

---

## 12. product-spec

No volatile claims. CURRENT. Quality: solid but generic PRD/tech-spec scaffolding; vertical-slice trace (outcome to flow to data to acceptance) and "facts / assumptions / decisions / open questions" separation are the value. Recommendation: keep.

## 13. product-teardown

No volatile claims. CURRENT. Quality: generic; evidence protocol (capture date, viewport, auth state) is the only non-obvious part. Overlaps landing-page audit mode for marketing-site teardowns. Recommendation: keep as low priority, or fold the marketing-site mode into landing-page audit. Effort S.

## 14. decision-doc

No volatile claims. CURRENT. Quality: generic ADR template; a frontier model produces this unprompted. Weight-sensitivity check and "experiment only if it can change the decision" are the only sharp lines. Recommendation: keep only if catalog breadth matters; otherwise drop. Not a merge candidate with product-spec (different trigger: choosing vs building).

## 15. user-insights

| Claim | file:line | Status | Note |
|---|---|---|---|
| SQL uses `FILTER (WHERE ...)`, `DATE_TRUNC`, `::date` casts | references/guide.md:51-75, 112-139, 147-164 | CURRENT | Postgres dialect; skill says "Adapt SQL dialect" (guide.md:141). Not volatile. |

Quality note: strong. "Do not infer historical retention from `last_active_at`", censoring/maturity, self-baseline decline, join-amplification checks are non-obvious. Recommendation: keep.

---

## 16. who-to-sell-to

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| PostHog source titled "The ideal customer profile framework", "PostHog newsletter" | references/frameworks.md:7 | AGING (citation wrong) | Article title is "Defining our ICP is the most important thing we ever did" (Andy Vandervell, 25 Jan 2024) at posthog.com/newsletter/ideal-customer-profile-framework. newsletter.posthog.com slug in that form 404s. | https://posthog.com/newsletter/ideal-customer-profile-framework , 4 Nov 2026 |
| PostHog: "Five similar paying customers is a good sign, ten is strong" | frameworks.md:13 | CURRENT | Source: "Reaching 5 paying customers who look the same... is a good sign for a B2B product; 10 or more is very strong." | same |
| Lenny: "Most founders got the ICP wrong at first... at least three attributes... Outbound data is a cleaner signal" | frameworks.md:21-23 | CURRENT | Matches article takeaways (subscriber-only post, 29 Aug 2023). | https://www.lennysnewsletter.com/p/how-to-identify-your-ideal-customer , 4 Nov 2026 |
| Gusto six filters (tiny California companies, no benefits, salaried only) | frameworks.md:25 | CURRENT | Source: five or fewer employees, California, no benefits, salaried only, other deductions, paid eight days after payroll. | same |
| Gong: "US software companies selling over video in English" | frameworks.md:25 | CURRENT (partial) | Source adds deal size $1k to $100k. | same |
| Superhuman: 40% "very disappointed"; ~40 responses directional | frameworks.md:33 | CURRENT | Source: "directionally correct results around 40 respondents". | https://review.firstround.com/how-superhuman-built-an-engine-to-find-product-market-fit/ (Nov 2018), 4 Nov 2026 |
| Retool: "first two guesses died fast; the third (developers at larger companies) worked" | frameworks.md:71 | STALE (misparaphrase) | Source: two simultaneous starting assumptions on different axes (target user = FileMaker developers; company size = small startups), both wrong; market turned out larger. Not three sequential guesses. | https://review.firstround.com/retools-path-to-product-market-fit-lessons-for-getting-to-100-happy-customers-faster/ (Jan 2023), 4 Nov 2026 |
| Retool: warm intros fake fit; language-market fit | frameworks.md:72-73 | CURRENT | Quote and "Excel sheet with higher-order primitives" story confirmed. | same |
| No URLs or dates for any of the seven sources | frameworks.md:7, 19, 31, 41, 58, 69 | QUALITY gap | QUALITY.md: "Date and cite... from primary sources". Third-party claims with names and numbers need URL + checked date. | n/a |
| Runtime names "Claude Code, Codex, Cursor", "Claude app" | SKILL.md:70-71 | CURRENT | Used only as environment examples. | n/a |

Quality note: the best skill in this set. One-topic-per-turn interview, pattern naming after each answer, "who approved the money", traceability of every ICP line, and the HTML report template are non-obvious and specific. It follows QUALITY.md interaction rules better than the rebuilt skills.

Recommendation: keep. Effort S: fix Retool line, fix PostHog title, add URL + checked date per source.

---

## Ranking: how wrong today (1 = most wrong)

| Rank | Skill | Reason | Fix effort |
|---|---|---|---|
| 1 | search-ready | FAQ/HowTo framing outdated (FAQ gone 7 May 2026), llms.txt status mislabeled, misses Search generative AI control, Gen AI report, Lighthouse agentic audits, llms.txt v2 | M |
| 2 | who-to-sell-to | Retool paraphrase wrong, PostHog title wrong, seven named sources with no URL or date | S |
| 3 | cold-outreach | Nothing false, but deletes current sender rules (Gmail/Yahoo 0.3%, RFC 8058, 48 h/2 days, Outlook 550 5.7.515) that agents get wrong | S |
| 4 | social-sharing | 1200x630 hardcoded undated; misses opengraph-image convention + size limits, Google og:image thumbnails; X doc dead | S |
| 5 | product-launch | Correct restraint, no dated platform facts (PH posting rules) | S |
| 6 | fundraising | No claims; missing dated SAFE/YC facts and dilution math | S-M |
| 7 | landing-page | Sources current; undated | S |
| 8 | user-insights | Dialect note only | none |
| 9-16 | landing-copy, ui-copy, readme, changelog, product-spec, product-teardown, decision-doc, interface-design | No volatile claims | none for staleness |

## Top 5 stale or aging claims

1. technical-seo.md:75 treats FAQ/HowTo as earnable rich results. FAQ rich result removed 7 May 2026 (docs removed 15 Jun 2026). https://developers.google.com/search/updates
2. ai-search-workflow.md:11/:59 labels llms.txt "provider adoption unconfirmed". Google Search says it does not use it (15 Jun 2026); Lighthouse Agentic Browsing audits it; spec is v2. https://developers.google.com/search/docs/fundamentals/ai-optimization-guide , https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt , https://llmstxt.org/
3. ai-search-workflow.md:16-32 crawler policy is robots-only. Google's Search generative AI control (Search Console, worldwide 31 Aug 2026) is the actual opt-out for AI Overviews / AI Mode. https://support.google.com/webmasters/answer/16908024
4. who-to-sell-to frameworks.md:71 Retool "first two guesses... third worked" misstates the source.
5. cold-outreach SKILL.md:28 / single-email-workflow.md:48 omit current sender rules entirely; QUALITY.md's "cite or verify live" is satisfied only nominally.

## Overlap analysis

**landing-page vs landing-copy vs interface-design vs ui-copy.** landing-page explicitly routes to the other three (landing-page/SKILL.md:15-18), but its architecture.md "select proof by claim" table and review lenses repeat landing-copy's claim/proof ledger and decision-path audit (landing-copy/SKILL.md:41-52, claim-first.md:34-50). Two skills trigger on "improve my landing page". Merge landing-copy into landing-page as a positioning/copy mode; keep claim-first.md and guide.md as references. ui-copy is distinct (product states, localization, accessible names): keep. interface-design is generic and overlaps installed design skills: rewrite with real judgment or drop.

**search-ready vs social-sharing.** search-ready's description (SKILL.md:3) and technical-seo.md:78 claim social previews. social-sharing owns that. Remove "social previews" from search-ready's description and route to social-sharing; keep both. Note the 2 Mar 2026 Google change makes og:image a search input, so a one-line cross-reference each way is warranted.

**product-spec vs decision-doc.** Different triggers (build a thing vs choose between options). product-spec already records decisions (SKILL.md:31). Keep separate; decision-doc is the weaker of the two and the first to drop if trimming.

**product-launch vs changelog.** No real overlap. changelog turns a git range into release copy; product-launch plans distribution and capture. Keep both. product-launch could route "announce what shipped" to changelog.

**user-insights vs who-to-sell-to.** Complementary. who-to-sell-to's framework 1 (frameworks.md:11) says to validate the ICP by retention/usage, which is user-insights' job. Add a one-line route from who-to-sell-to's report to user-insights when event data exists. Keep both.

**cold-outreach vs who-to-sell-to.** who-to-sell-to's report includes "an outreach template that opens with the trigger" (report-guide.md:41) and routes to cold-outreach (SKILL.md:90). Fine as is; ensure the template defers deliverability to cold-outreach once cold-outreach carries the dated rules.

**readme vs agent-instructions.** Same evidence-first spine and the same command-verification labels (readme/SKILL.md:82 vs agent-instructions/SKILL.md:61-66). Different readers and outputs. Keep both; optionally share a reference for verification labels.

## Keep / merge / rewrite / drop

| Skill | Verdict | Reason |
|---|---|---|
| search-ready | Keep, update (M) | Good evidence model; 2026 Google/Chrome changes missing |
| social-sharing | Keep, small update (S) | Non-obvious, mostly current |
| landing-page | Keep as the merge target | Owns the page argument |
| landing-copy | Merge into landing-page | Duplicates proof/claim and audit logic |
| interface-design | Rewrite (L) or drop | Generic; no judgment beyond a frontier model's default |
| ui-copy | Keep | Distinct, non-obvious state and l10n rules |
| readme | Keep | Solid verification contract |
| changelog | Keep | Distinct job |
| cold-outreach | Rewrite deliverability section (S) | Lost the concrete current rules that are its reason to exist |
| fundraising | Keep, add dated SAFE reference (S-M) | Thin on the math founders get wrong |
| product-launch | Keep, add dated platform block (S) | Waitlist reference is strong |
| product-spec | Keep | Generic but useful scaffolding |
| product-teardown | Keep (low priority) or fold marketing mode into landing-page | Mostly generic |
| decision-doc | Keep or drop | Generic ADR |
| user-insights | Keep | Strong non-obvious analytics judgment |
| who-to-sell-to | Keep, fix citations (S) | Best skill in the set |

## Adjacent findings (outside the audited files)

- `~/.claude/skills/search-ready/SKILL.md` (the copy this user actually runs) is the pre-rebuild version and is STALE: recommends FAQPage + HowTo for SaaS, blog and docs (lines 75-77, FAQPage template at :109), lists only GPTBot/ClaudeBot/CCBot/PerplexityBot/OAI-SearchBot/ChatGPT-User (missing Claude-SearchBot, Claude-User; Anthropic's current doc lists ClaudeBot, Claude-User, Claude-SearchBot only), and prescribes "one statistic per 150-200 words" (line 331), which Google's guide contradicts. Reinstall from the repo. Anyone who installed search-ready before Aug 2026 has this copy too.
- `~/.claude/skills/cold-email` and `~/.claude/skills/changelog` are also pre-rebuild copies.
- `site/app/robots.ts:6-15` (the slashskills site, not a skill) allows `Claude-Web`, which Anthropic no longer documents, and omits `Claude-SearchBot`. Harmless under `User-agent: *` allow, but the explicit list is out of date. https://support.claude.com/en/articles/8896518 (updated 7 Apr 2026), checked 4 Nov 2026. OpenAI now also documents `OAI-AdsBot`; https://platform.openai.com/docs/bots , 4 Nov 2026.
- `site/app/changelog/page.tsx:176` says "updated cold-email with 2026 deliverability requirements"; the repo's cold-outreach no longer contains them.
