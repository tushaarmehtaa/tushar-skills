# Changelog

All notable changes to tushar-skills.

---

## [Unreleased]

- added optional PostHog tracking to the site for page views, install copies and ZIP downloads, tagged `site: slashskills`, with session recording off; without the two `NEXT_PUBLIC_POSTHOG_*` variables the site runs as before
- darkened the site's grey text to pass contrast checks, made the footer astronaut's click area match its body, cut its image from 311 KB to 31 KB, and made the footer skill count follow the catalog
- added `fact-check`: audits a post, deck, page, script or caption claim by claim, traces every number, quote and date to a source you can open, and returns a claim ledger with a change list; nothing is "fixed" by inventing a better-sounding fact. Untested in runtimes
- added `taste-evals`: proves a prompt, model or pipeline change made subjective output better, with a frozen held-out set, blind pairwise judging in both orders, a judge calibrated on real hits and flops before its score counts, and a decision rule written before the run. Untested in runtimes
- merged `landing-copy` into `landing-page`, which now has a copy and positioning mode and one claim and proof ledger; dropped `interface-design` and `product-teardown`. Their pages redirect permanently, and `landing-page` audit mode keeps the teardown capture protocol. 34 skills total
- updated 15 skills against vendor docs checked 4 Nov 2026: Sentry v11 data collection defaults in `analytics`; explicit Supabase grants, new API keys and `getClaims()` in `supabase`, which now owns Supabase guidance for `auth-implementation`; Auth.js maintenance status and a Better Auth path in `auth-implementation`; AI SDK 7 and its `usage` billing trap in `ai-product-development`; how Claude Code, Codex and Cursor load AGENTS.md and CLAUDE.md in `agent-instructions`; FAQ rich results, llms.txt and Google's AI controls in `search-ready`; dated Gmail, Yahoo and Outlook sender rules in `cold-outreach` and `email-with-resend`; fail-closed environment and `past_due`/`paused` states in `payments-with-dodo`; Lemon Squeezy status in `credit-metering`; PostHog exposure defaults in `product-experiments`; fail-open timeouts in `rate-limit`; Next.js image conventions in `social-sharing`; source citations in `who-to-sell-to`
- `npm run validate` now fails when a skill file cites a web source without a "checked YYYY-MM-DD" date
- the November 2026 audit behind these changes is in `workspace/skill-audit-2026-11/REPORT.md`
- split the Claude Code plugin in two: `slashskills` (`plugin/`) holds the 5 skills tested in Claude Code and is the one submitted to Anthropic's plugin directory; `slashskills-labs` (`plugins-labs/`) holds the other 30. `decision-doc` and `readme` moved to `slashskills-labs`, so existing installs get them back with `/plugin install slashskills-labs@slashskills`. `npm run plugin:build` copies the root skills into both plugins, and `npm run check` now fails when a copy drifts
- the `who-to-sell-to` report template no longer links to slashskills.xyz in its footer
- added `who-to-sell-to`: a one-question-at-a-time interview that builds your ideal customer profile from real paid and lost deals, researches the company when web access exists, and delivers a self-contained HTML report with the ICP card open and the plan in collapsible sections; verified in Claude Code, Codex and Cursor untested, with a real run on its page and a permanent redirect from the old `/icp-interview` name
- rebuilt the site around skill names: every row and page leads with its /name, grouped into shape, build, ship and grow, with one taxonomy shared with skills.sh.json
- added real Claude Code runs on sample projects for all 34 skills, each shown on its page as a result card; `image-editing` ran once against OpenAI's image edit endpoint and kept every word on the banner exact
- `deploy-check` no longer prints secret values that look fake or test-only, and always includes a rollback section; re-verified in Claude Code (15/15 discovery, 5/5 explicit, 1.00 vs 0.63 without the skill)
- rewrote the homepage hero: one-line headline, a subheadline that says what the skills do, and three real results linking to their skills; the header shows "Open source on GitHub" until stars pass 100
- moved the install-all command into the homepage hero, added an inline installer that remembers the agent and copies a prompt, and moved guides off the homepage
- added generated skill history and validation that keeps profiles, proof, skills.sh groupings and package directories in sync

- added six controlled Sol/Astra changelog runs to the instruction guide, with measured latency, usage-based cost estimates and the observed Ultrafast API rejection

- added an MCP event workflow guide and reproducible local callback, retry and permission fixture; all 15 tests pass, with host integration explicitly untested

- expanded the ChatGPT guide with plugin packaging and sharing instructions, a checked decision-doc fixture, and explicit runtime verification limits
- added homepage guide discovery, practical GPT Image 2.5 and Astra instruction guides, and linked skill workflows
- added `image-editing` with reference tracking, bounded revisions, and explicit untested runtime support

- expanded the Codex guide with controlled catalog-pressure measurements across 119 to 209 visible skills
- updated `skill-creator` to front-load distinctive capability and trigger language after controlled selection checks
- simplified skill pages and the requirements table to focus on installation, surfaces, and required access
- added `humanize`, `landing-page`, and `mobile-first` as evidence-led, interactive workflows with distinct ownership, complete references, and behavioral evals
- reconstructed all 30 skills around adaptive modes, consequential questions, safety boundaries, concrete outputs, and outcome-level verification; removed forced questionnaires, personal house styles, false precision, static prices, and stale provider folklore
- rebuilt specialist references as conditional package knowledge instead of hidden standalone skills, including current auth, Supabase, Resend, Dodo, AI streaming, experimentation, analytics, search, copy, interface, and video workflows
- added a repository quality contract and normal, ambiguous, and risk eval prompts for every catalog skill, then cross-reviewed representative high-risk cases across independent audit lanes
- rendered every bundled Markdown reference on each skill page and rewrote intra-package links to working on-page anchors
- hardened package rendering against duplicate/colliding anchors, unsafe link schemes, encoded traversal, malformed source URLs, and JSON-LD script injection
- expanded validation to reject standalone reference frontmatter, require navigation for long references, validate Markdown fragments and URL policy, and keep all 30 generated ZIPs synchronized
- consolidated the library from 38 narrow packages into 30 outcome-driven skills with generic public names
- merged SEO and AI search into `search-ready`; model usage and economics into `ai-cost-audit`; cold email and sequences into `cold-outreach`; product brief and MVP planning into `product-spec`; founder frameworks and VC pitching into `fundraising`; Dodo pricing and webhooks into `payments-with-dodo`; and launch planning with waitlist implementation into `product-launch`
- expanded `ai-product-development`, `analytics`, `product-experiments`, `agent-instructions`, `ui-copy`, `landing-copy`, `social-sharing`, and `demo-video` beyond their earlier single-feature scopes
- retired the standalone `file-upload` package and synchronized the catalog, generated README, downloads, runtime metadata, tests, and site copy
- made Codex the primary local runtime across the installer, documentation, and site defaults
- linked the site footer to [tushaarmehtaa.xyz](https://tushaarmehtaa.xyz)
- migrated every package to standard Agent Skills frontmatter with an MIT license, portable descriptions, reachable bundled references, and a shared capability/support catalog
- corrected deterministic installers for Claude Code, Codex, and Cursor, while limiting Claude app upload guidance to chat-capable workflows
- added runtime guides, a compatibility matrix, synchronized README/ZIP generation, and repository validation for package integrity

## 2026-07-16
- rebuilt `/remove-ai-slop` with hard bans for unmistakable design and copy slop plus evidence-based scoring for contextual patterns
- added rendered and cross-route convergence audits, page-role and UI-state checks, copy clustering, claim provenance, and approval-safe blocked fixes

## 2026-06-26
- rewrote `aeo-ready` as a full SEO + AEO skill: live site fetch in Phase 0, technical SEO layer, authority + directory strategy, programmatic SEO check, web search for citation strategy, implementation cadence, 90-point audit report

## 2026-06-22
- added `/tushar-design` skill
- added complete branding metadata — favicon, OG image, Twitter cards, web manifest
- fixed favicon to use Next.js file-based `app/icon.svg`

## 2026-06-20
- added 5 new skills: `app-copy`, `product-brief`, `decision-doc`, `teardown`, `debug-perf`
- improved 4 existing skills: `cold-email`, `gtm-launch`, `model-audit`, `economics`
- removed non-owned skills from the repo

## 2026-06-19
- rewrote `model-audit` with 2026 pricing tables, cache math, and batch API flags
- updated `cold-email` with 2026 deliverability requirements and signal-based formula
- updated `aeo-ready` with 2026 AEO research
- updated `gtm-launch` with 2026 channel playbooks
- updated `cold-outreach-sequence` with 2026 multichannel research
- updated `economics` with 2026 model pricing, cache, and batch math
- expanded `/remove-ai-slop` with deep research + interactive confirmation flow
- animation polish pass on the site

## 2026-06-16
- added `/remove-ai-slop` skill
- added `/pmarca` and `/pitch-vc` interactive skills
- made 6 planning skills interactive
- added logos to all skills in the table
- fixed zip downloads, README skill count, and missing skills

## 2026-06-08
- added `/gtm-launch` skill
- added Claude app zip download button on each skill page
- audited all 26 skill descriptions
- fixed zip download path resolution and external skill links

## 2026-03-22
- upgraded site animations and design polish
- added 5 content skills (25 total): `app-copy`, `readme`, `product-brief`, `teardown`, `decision-doc`
- updated `landing-copy`

## 2026-03-15
- added `/remotion-video` skill (20 total)

## 2026-03-08
- stripped AI slop from all skill openers
- rewrote 10 skills to match consistent format
- added 10 new skills: `ship-email`, `aeo-ready`, `og-image`, `pricing-page`, `cold-outreach-sequence`, `dodo-webhook`, `segment-users`, `mvp-spec`, `landing-copy`, `make-skill`

## 2026-03-07
- added `/wire-auth` and `/add-analytics` (9 total)

## 2026-03-06
- added `/seo-ready` and `/ship-credits`
- redesigned frontend

## 2026-03-02
- added `npx skills add` command to README and hero section

## 2026-03-01
- initial launch: `deploy-check`, `model-audit`, `economics`, `changelog` skills
- slashskills frontend with Geist font system
- `cold-email` skill
