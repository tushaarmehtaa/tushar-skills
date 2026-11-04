# Skill audit, November 2026

Audited 4 Nov 2026 against `main` at 6b65b09. Covers 34 of the 35 skills. `remove-ai-slop` is out of scope because a parallel session is rewriting it. Nothing in any skill was changed. This is a list for approval.

Every volatile claim was checked live on 4 Nov 2026 against vendor docs, changelogs, pricing pages or the npm registry. Full claim tables with file:line, status and source URL are in [`evidence/`](evidence/). The six claims that drive the top of the ranking were checked a second time independently: Sentry v11 data collection, the Supabase grants change, Google's FAQ result removal, AI SDK 7 stream helpers, Claude Code's AGENTS.md loading and Google's Search generative AI control.

## Status, 4 Nov 2026

The top 10 actions are applied on branch `claude/skill-audit-807de4`: 16 skills updated, landing-copy merged into landing-page, interface-design and product-teardown retired with redirects, fact-check and taste-evals added, and a validator rule that fails any skill citing a web source without a check date. The catalog is now 34 skills.

Still open from this report: the demo-video rewrite and license check, ai-cost-audit's pricing-dimension checklist, dated facts for fundraising and product-launch, skill-creator's spec fields, and the talk-notes, talk-clips and seo-newsroom candidates. None of the changed skills has a new runtime test yet.

Two claims in this report were corrected after a fact-check pass: the Supabase grants enforcement date is scheduled, not confirmed, and the Sentry `withSentryConfig` move is cited to the Next.js migration page.

## Summary

| Skill | Verdict | Why | Effort |
|---|---|---|---|
| analytics | Update now | Sentry v11 (23 Sep) collects identity, cookies, headers and bodies by default. The skill treats capture as opt-in. PostHog flush advice contradicts PostHog. | S |
| supabase | Update now | New projects no longer auto-grant new tables, and enforcement on existing projects was scheduled for 30 Oct. Missing GRANTs return 42501. No mention of new API keys, legacy key removal or `getClaims()`. | S |
| ai-product-development | Rewrite | Streaming reference teaches AI SDK 5/6 as "current". On v7 the helpers are deprecated and `usage` changed meaning, so the billing example under-bills or double-counts. | M |
| agent-instructions | Rewrite | Claude Code reads AGENTS.md only when no CLAUDE.md exists (since 18 Sep). Following the skill can silently hide existing guidance. | S |
| auth-implementation | Update | Calls Auth.js v5 "current". It is still beta and in maintenance mode. No Better Auth path. Duplicates supabase's RLS and SSR guidance. | M |
| search-ready | Update | Treats FAQ as an earnable rich result (gone 7 May). Mislabels llms.txt. Misses Google's AI Overviews opt-out and Gen AI performance report. | M |
| cold-outreach | Update | The rebuild deleted the sender rules (0.3% spam rate, RFC 8058, Outlook 550 rejection). Those rules are the reason the skill exists. | S |
| email-with-resend | Update | Says "audiences" (now Contacts, Segments, Topics). Treats DMARC as optional. Gmail, Yahoo and Outlook require it for bulk senders. | S |
| payments-with-dodo | Update | An unset env var silently means live mode. The state model has no `past_due` or `paused`. Ignores Dodo's native credits. | S |
| demo-video | Rewrite | Never raises Remotion's company license. Differs from the HyperFrames version you actually run. Official Remotion skill has 744K installs. | M |
| credit-metering | Update | Strongest build skill. Lemon Squeezy shown as a peer while it winds down. PlanetScale filed as MySQL only. | S |
| who-to-sell-to | Update | Misquotes the Retool source and the PostHog title. None of its seven named sources has a URL or date. | S |
| social-sharing | Update | Undated 1200x630. Misses the `opengraph-image` file convention and its size limits. X card docs now 404. | S |
| landing-copy | Merge into landing-page | Two skills fire on "fix my landing page". Claim and proof logic is duplicated nearly line for line. | M |
| landing-page | Keep as merge target | Owns the page argument. Absorbs landing-copy as a copy mode. | with merge |
| interface-design | Drop | Generic: nothing a frontier model doesn't already do. 5 installs against Anthropic's frontend-design at 1.07M. | S |
| product-teardown | Drop | Generic apart from its capture protocol. 5 installs. competitor-profiling has 100K. | S |
| ai-cost-audit | Update | No stale facts. Its formula misses 2026 pricing factors: prompt-size tiers, per-model cache multipliers, fast and flex tiers, residency uplifts. | S |
| fundraising | Update | Thin where founders lose money: no dated SAFE terms, no post-money stacking math. | S-M |
| product-launch | Update | Correct restraint, no dated platform facts. The waitlist reference is strong. | S |
| skill-creator | Update | Missing the spec fields, the fact that non-spec keys fail on upload, and `claude plugin eval`. | S |
| rate-limit | Update | Doesn't say Upstash fails open on timeout by default, which is what makes the outage policy necessary. | S |
| product-experiments | Update | In PostHog, evaluating a flag counts as exposure. Has a second PostHog adapter that duplicates analytics'. | S |
| performance-diagnosis | Keep | Method, not facts. Optional note: `use cache` doesn't persist across serverless instances. | S |
| mobile-first | Keep | Best cited skill. One MDN link redirects. | S |
| deploy-check | Keep | Generic but restrained and tested. 61 installs. | none |
| decision-doc | Keep | Generic ADR, but 51 installs. First to cut if trimming. | none |
| humanize | Keep | Real judgment against over-correction. Sources undated. | none |
| image-editing | Keep | Narrow but changes behavior. Verifies every model fact at run time. | none |
| ui-copy | Keep | Distinct state and localization rules. | none |
| readme | Keep | Solid command-verification contract. 53 installs. | none |
| changelog | Keep | Distinct job, tested, 56 installs. | none |
| product-spec | Keep | Generic but useful vertical-slice trace. | none |
| user-insights | Keep | Strong analytics judgment models skip. | none |

**Add** (detail in [What to add](#1-what-to-add)):

| New skill | Job | Effort |
|---|---|---|
| fact-check | A claim ledger for any post, deck or page. Every number, quote and date traces to a primary source or gets cut. | M |
| taste-evals | Prove a prompt or model change improves subjective output: held-out set, blind compare, judge calibrated on real hits and flops. | M |
| talk-notes | A talk or podcast becomes one dense notes image. Every line is checked against the transcript. | M |
| talk-clips | Score the moments in a long video, cut a vertical reel, QA it by re-transcribing. | L |
| seo-newsroom | A daily scout that decides reject, hold, update or publish, under a hard page cap. | S |

## Top 10 actions

1. **analytics:** rewrite `references/sentry.md` for v11 `dataCollection`. Default to restricting it. Fix the PostHog init and flush guidance. Privacy risk today. S.
2. **supabase:** put GRANTs in the same migration as `create table`. Add the new keys, legacy-key removal and `getClaims()`. Make supabase the only owner of RLS, grants and SSR. auth-implementation links to it. S.
3. **ai-product-development:** cut the version-pinned streaming code. Route SDK specifics to Vercel's own `ai-sdk` skill and live docs. Keep the two judgment items: re-authorize inside tool handlers, and reserve then settle usage. Fix the `usage` billing trap. M.
4. **agent-instructions:** rebuild around the loading matrix: which file Claude Code, Codex and Cursor read, precedence, shadowing and size caps. Default to one AGENTS.md plus `@AGENTS.md` in CLAUDE.md. S.
5. **search-ready:** FAQ and HowTo are gone. Reclassify llms.txt: Google ignores it, Lighthouse audits it, spec is v2. Add the Search Console AI control and the Gen AI report. Hand social previews to social-sharing. M.
6. **auth-implementation:** add a Better Auth reference. Mark Auth.js as maintenance-only. Add the Clerk `role` claim needed for Supabase. M.
7. **Money and mail defaults:** payments-with-dodo fails closed on an unset environment and adds `past_due` and `paused`. One dated Gmail, Yahoo and Outlook sender table, shared by cold-outreach and email-with-resend. S each.
8. **Consolidate:** merge landing-copy into landing-page. Drop interface-design and product-teardown. Repoint the routes in landing-page and humanize. 34 skills become 31. M.
9. **Date and cite pass:** no claim in the 10 platform skills carries a date, and "current" appears up to 12 times per skill. Replace each "current" with "checked <date>, <url>" or a verify-at-run-time step. Add a validator check for undated "current". In vendor skills, route API shapes to the vendor's official skill and keep the failure-mode judgment. M.
10. **Build fact-check and taste-evals first.** They fill the two clearest catalog gaps and fit the catalog's builder audience. talk-notes is third, pending where the content skills should live.

---

## Cross-cutting findings

**The rebuild fixed prices and broke dates.** The August rebuild removed nearly every model name, price and limit and replaced them with "verify against current docs". That is why most code shapes are still right three months later. It also replaced dates with the word "current". None of the 10 platform skills dates a claim. So the skills didn't flag the vendor default changes that shipped after August: Sentry v11 (23 Sep), Supabase grants (scheduled 30 Oct) and Claude Code AGENTS.md (18 Sep). QUALITY.md asks for "date and cite ... or require live verification". In practice the skills do neither for defaults.

**Vendor skills compete with the vendors.** Every vendor-named skill now has an official counterpart on skills.sh (queried through its search API on 4 Nov 2026):

| Ours | Official or leading skill | Installs |
|---|---|---|
| supabase | supabase/agent-skills `supabase` | 355,399 |
| demo-video | remotion-dev/skills `remotion-best-practices` | 744,235 |
| ai-product-development | vercel/ai `ai-sdk` | 71,076 |
| auth-implementation | better-auth/skills, clerk/skills | 130,313 / 58,207 |
| email-with-resend | resend/resend-skills `resend` | 24,173 |
| rate-limit | upstash/skills `upstash-ratelimit-js` | 23,999 |
| payments-with-dodo | dodopayments/skills `webhook-integration` | 1,118 |

Ours win on cross-cutting failure modes the vendor skills skip: webhook inboxes, ledgers, tenant isolation, outage policy, negative auth tests. They lose on API currency, which is exactly what keeps going stale. Structural fix: keep the judgment, route the API shapes to the vendor's skill or docs.

**Fixes land twice.** Every root skill is byte-identical to its copy in `plugin/skills/` or `plugins-labs/skills/`. The drift check catches a missed copy. Budget for it.

**Install signal.** Snapshot of 13 Oct (`site/lib/installs-snapshot.json`): eight skills have 44 to 94 installs (remove-ai-slop, deploy-check, landing-copy, changelog, rate-limit, readme, decision-doc, supabase). The other 26 have 1 to 6. Only 5 skills have a recorded runtime test. Install counts favor the skills that existed under these names before the rebuild, so treat them as a weak signal. They still argue against dropping decision-doc or deploy-check on genericness alone.

**Outside the skills.**
- Your locally installed `search-ready`, `cold-email` and `changelog` in `~/.claude/skills/` are pre-rebuild copies. The local `search-ready` recommends FAQPage and HowTo schema everywhere. That is wrong today. `demo-video` has two diverging local copies. Personal `economics` and `model-audit` duplicate `ai-cost-audit`.
- `site/app/changelog/page.tsx:176` says cold-email got "2026 deliverability requirements". The current cold-outreach no longer has them.
- `site/app/robots.ts` lists `Claude-Web`, which Anthropic no longer documents, and omits `Claude-SearchBot`. Harmless under `User-agent: *`, but out of date ([Anthropic crawler doc](https://support.claude.com/en/articles/8896518), updated 7 Apr 2026).

---

## 1. What to add

Method: git history of this repo since 8 Aug, git logs of the 29 repos in `~/Dev/active`, personal and project skills, memory notes and `SKILL-WEEK.md` (9 Oct). Every candidate was checked against the 35 catalog skills and the skills.sh search API. Names of clients and private projects are kept out of this public file. The full evidence with paths, commits and names is in the private file `~/Dev/active/SKILL-AUDIT-2026-11-ADDITIONS.md`.

The pattern: the catalog covers building and growing a product. Since August most of the repeated work has been content production and evals of creative output. None of the 35 skills takes a transcript, a draft to fact-check or a prompt eval as input. None of the five skills planned in SKILL-WEEK on 9 Oct has been built.

### fact-check (rank 1)
- **Job:** audit any post, deck or page claim by claim. Statuses: verified, reported, company claim, dropped. Separate the event date from the publish date. Cut or relabel anything without a primary source.
- **Evidence:** the same rule has been rebuilt by hand in at least 7 places since 9 Oct: a project research skill with a claim ledger (11 Oct), a reel review skill that traces every caption to the transcript (2 Nov), four memory rules written after rejected work, and this repo's own SEO newsroom rule 4.
- **Gap:** landing-copy checks evidence only on landing pages. humanize fixes style, not truth. On skills.sh, the closest matches have 1.4K installs or fewer. `mattpocock/research` (762K) researches; it doesn't audit a draft.
- **Fit:** Grow or Ship. Also feeds landing-page, product-launch and the content skills below.

### taste-evals (rank 2)
- **Job:** prove a prompt or model change makes subjective output better. Use a held-out set and a blind side-by-side compare. Check the judge against real hits and flops before trusting its score.
- **Evidence:** about 20 commits across 3 repos (5 Sep to 23 Oct). They include a judge that turned out inverted (AUC 0.16) until it was switched to pairwise scoring (0.67), a sharpness metric validated at AUC 0.78, a "has a take" metric dropped at 0.59, and pre-registered "no judge clears the bar, no re-score" rules.
- **Gap:** ai-product-development gives evals one step about correctness. On skills.sh, eval skills are either vendor-bound (LangSmith 5.1K, Arize 3.2K) or about code (eval-harness 11.8K). None covers judge calibration.
- **Fit:** Build, next to product-experiments. It directly fixes ai-product-development's weakest part.

### talk-notes (rank 3)
- **Job:** turn a talk, podcast or essay series into one dense notes image. Every line is checked against the transcript, the headline states the takeaway, and the language is plain.
- **Evidence:** about 33 notes boards in six weeks, 22 transcripts, a working generator script, two memory rules from rejected drafts. Item 1 in SKILL-WEEK, marked "build first".
- **Gap:** `baoyu-infographic` (33K) is a generic image generator with no copy bar. Transcript and summary skills stop at text.
- **Fit:** this does not belong in Shape, Build, Ship or Grow. Decide first between a new group and a separate pack. SKILL-WEEK already lists that as open.

### talk-clips (rank 4)
- **Job:** score the moments in a long video for reach, cut a 25 to 45 second vertical reel with captions and credit, then QA it by re-transcribing the output and checking frames and loudness.
- **Evidence:** 11 reels from 6 sources on 1 and 2 Nov, made with a seven-skill project pipeline, plus 8 logged edits from 28 Sep to 28 Oct.
- **Gap:** `talking-head-recut` (408K) adds graphics to a clip that plays in full. It never picks moments. Clipping skills on skills.sh have 2.6K installs or fewer.
- **Fit:** same placement question as talk-notes. Shares an ingest step with it. Largest build of the five.

### seo-newsroom (rank 5)
- **Job:** a daily scout of your niche that turns each finding into one decision: reject, hold, update an existing page or publish one. Behind evidence gates and a hard daily URL cap.
- **Evidence:** ran in 4 repos with 23 reviewed reports (27 Aug to 30 Sep). Two cron jobs are still live. A 206-line bootstrap prompt is already in this repo (`SEO-NEWSROOM-BOOTSTRAP-PROMPT.md`).
- **Gap:** `content-strategy` (171K) and `programmatic-seo` (156K) push volume, the opposite of a cap. search-ready audits a site; it doesn't decide what to publish.
- **Caveat:** no reports after 30 Sep. Cheapest to package, weakest evidence of continued use.

### Considered and rejected
- **client-pitch:** six proposals in six weeks, but `sales-enablement` (124K) is close enough for most readers, and the edge (the prospect's own brand) depends on per-client assets.
- **brand-kit:** taste-skill `brandkit` (391K) owns it.
- **carousels:** coreyhaines31 `social` (92K) covers them. The useful part becomes fact-check.
- **handoff and resume files:** mattpocock `handoff` (1.09M) covers them.
- **dither and museum posters:** aesthetic formats, not product jobs. A creative pack, if anything.
- **/banger:** belongs to the design-slop session.
- **job applications:** idle since 7 Aug.

---

## 2. What is stale

Ranked by how wrong each skill is today. Status key: STALE = wrong today. AGING = true but superseded, incomplete in a way that bites, or about to expire. Every source was checked on 4 Nov 2026. Full tables: [`evidence/stale-platform.md`](evidence/stale-platform.md), [`evidence/stale-ai.md`](evidence/stale-ai.md), [`evidence/stale-web.md`](evidence/stale-web.md).

### 1. analytics: STALE, privacy risk
- `references/sentry.md:21-27` treats request data capture as something you enable. **@sentry/nextjs 11.0.0 (23 Sep 2026) removed `sendDefaultPii`.** With `dataCollection` unset, it collects user identity, cookies, headers, bodies and query parameters by default. Sources: [Sentry v10 to v11 migration](https://docs.sentry.io/platforms/javascript/migration/v10-to-v11/), [Sentry blog, 28 Aug 2026](https://blog.sentry.io/datacollection-control-panel/).
- `sentry.md:15`: in v11, `withSentryConfig` moved to `@sentry/nextjs/config` ([Next.js v10 to v11 migration](https://docs.sentry.io/platforms/javascript/guides/nextjs/migration/v10-to-v11/)).
- `references/posthog.md:22-38`: the init template is the old Provider shape. PostHog now uses `instrumentation-client.ts` with `defaults: '2026-08-30'` ([PostHog Next.js docs](https://posthog.com/docs/libraries/next-js)).
- `posthog.md:74` advises against `flushAt: 1`. PostHog's own guide sets `flushAt: 1, flushInterval: 0` and `await shutdown()` for short-lived functions. Following the skill drops server events on serverless.

### 2. supabase: STALE, breaks new tables
- `SKILL.md:17` treats grants as a lock-down step. **New tables in `public` stop being reachable through the Data API without explicit GRANTs** to `anon`, `authenticated` and `service_role`, and PostgREST returns 42501. New projects default to this since a gradual rollout from 30 May 2026. Enforcement on existing projects was scheduled for 30 Oct 2026. The changelog announces it in advance, and the docs (updated 22 Oct) still describe auto-grants on existing projects, so no first-party source confirms the switch happened. Explicit GRANTs in the migration are correct either way. Sources: [Supabase changelog 45329](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically), [Securing your API](https://supabase.com/docs/guides/api/securing-your-api).
- Missing: `sb_publishable_` and `sb_secret_` keys, removal of legacy anon and service keys ("late 2026, TBC"), asymmetric JWT signing keys and `getClaims()` ([API keys](https://supabase.com/docs/guides/api/api-keys), [signing keys](https://supabase.com/docs/guides/auth/signing-keys)).
- `SKILL.md:16`: "`migration up` is not a substitute for remote deployment" is imprecise. `migration up --linked` applies to remote.

### 3. ai-product-development: STALE, billing bug
- `references/streaming.md:3` frames AI SDK v5 as the current line. **AI SDK 7.0.0 shipped 25 Jun 2026** (now 7.0.162), six weeks before the rebuild.
- `streaming.md:24,55`: `toUIMessageStreamResponse()` is deprecated in v7. Replacement: `createUIMessageStreamResponse({ stream: toUIMessageStream(...) })` ([AI SDK 7 migration guide](https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0)).
- `streaming.md:47-48` settles billing on `onFinish({ usage })`. In v7, `onFinish` became `onEnd`, and `usage` became the total across steps. On v5 and v6 it was the final step only. Copied as written, the example under-bills multi-step tool runs on v6, and code that sums `usage` per step double-counts on v7.
- `streaming.md:31`: `z.custom<UIMessage>()` with no predicate accepts anything. The claimed shape validation never happens. Use `validateUIMessages`.

### 4. agent-instructions: STALE, can hide guidance
- `SKILL.md:25-26` splits AGENTS.md and CLAUDE.md by runtime. **Since Claude Code 2.1.277 (18 Sep 2026), Claude Code reads AGENTS.md only when no CLAUDE.md exists** in the working directory or above. If a CLAUDE.md exists without `@AGENTS.md`, the AGENTS.md content is ignored ([Claude Code memory docs](https://code.claude.com/docs/en/memory)).
- Missing Cursor's AGENTS.md support ([Cursor rules](https://cursor.com/docs/context/rules)) and Codex's `AGENTS.override.md` and its 32 KiB cap. The skill's normal eval case targets Codex.

### 5. auth-implementation: STALE framing
- `references/nextauth.md:3` "current Auth.js v5-style". v5 is still `5.0.0-beta.32`, and a plain `npm i next-auth` installs 4.24.15. The Better Auth team has maintained Auth.js since 22 Sep 2025, with security patches only, and recommends Better Auth for new projects ([Better Auth blog](https://better-auth.com/blog/authjs-joins-better-auth)). The skill has no Better Auth path.
- `references/clerk.md:70-77`: Clerk with Supabase also requires a `role: authenticated` claim on Clerk tokens. Without it, RLS silently fails ([Supabase Clerk guide](https://supabase.com/docs/guides/auth/third-party/clerk)). `clerk.md:24-27`: the matcher omits `/__clerk/(.*)`.
- `references/supabase-auth.md:50` preserves legacy anon and service key names. Those keys go away in late 2026.

### 6. search-ready: STALE on Google
- `references/technical-seo.md:75` treats FAQ and HowTo as earnable rich results. FAQ rich results stopped 7 May 2026, and Google removed the docs 15 Jun ([Search Central updates](https://developers.google.com/search/updates)).
- `references/ai-search-workflow.md:11,59` labels llms.txt "provider adoption unconfirmed". Google Search says it doesn't use the file. Chrome Lighthouse's Agentic Browsing category audits it. The spec is at v2 ([AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Lighthouse llms.txt audit](https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt), [llmstxt.org](https://llmstxt.org/)).
- Missing: the Search Console **Search generative AI control** to opt out of AI Overviews and AI Mode ([Google help](https://support.google.com/webmasters/answer/16908024), [Google blog, 3 Jun 2026](https://blog.google/products-and-platforms/products/search/new-controls-website-owners/)) and the Gen AI performance report.
- Overlap: `SKILL.md:3` claims social previews, which belong to social-sharing.

### 7. cold-outreach: AGING by deletion
- `SKILL.md:28` and `single-email-workflow.md:46-48` say "check authentication" with no rules. Current rules: Gmail and Yahoo spam rate under 0.3%. RFC 8058 one-click unsubscribe for bulk senders. Unsubscribes honored within 48 hours (Gmail) or 2 days (Yahoo). Outlook.com rejects non-compliant bulk mail with `550 5.7.515` since 5 May 2025. Sources: [Gmail sender guidelines](https://support.google.com/mail/answer/81126), [Yahoo best practices](https://senders.yahooinc.com/best-practices/), [Microsoft, 2 Apr 2025](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730). The pre-rebuild `cold-email` had these thresholds and they are still correct.

### 8. email-with-resend: AGING
- `SKILL.md:3,19` "audiences". Resend moved to global Contacts, with Segments for targeting and Topics for per-category opt-out ([Resend docs](https://resend.com/docs/dashboard/audiences/introduction)). The agent may rebuild Topics by hand.
- `references/guide.md:67` "add DMARC according to the domain's delivery policy". DMARC is required for bulk senders at Gmail, Yahoo and Outlook. Same sources as cold-outreach.

### 9. payments-with-dodo: AGING, with a money hazard
- `references/pricing-and-checkout.md:37-41`: the SDK's `environment` defaults to `live_mode`. If `DODO_PAYMENTS_ENVIRONMENT` is unset, the cast yields `undefined` and the client talks to live (dodopayments 2.61.1 `client.d.ts`).
- `references/webhooks.md:96` and `implementation-guide.md:38` don't include `subscription.past_due`, `paused` or `unpaused`, so a past-due subscriber can't be represented ([Dodo webhook events](https://docs.dodopayments.com/developer-resources/webhooks/intents/webhook-events-guide)).
- Native credit entitlements and `credit.*` events are not mentioned, so an agent builds a parallel ledger.

### 10. demo-video: AGING
- No mention of the Remotion license. It is free only for individuals, companies with up to 3 employees, non-profits and evaluation. `--license-key` arrived in v4.0.539 ([Remotion LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)).
- `references/audio.md:26`: `<Audio>` from `@remotion/media` is now preferred, and volume callbacks are no longer recommended ([Remotion audio docs](https://www.remotion.dev/docs/audio)).
- The catalog version is Remotion-only. Your installed copy and `~/.claude/CLAUDE.md` describe Remotion plus HyperFrames. The same name means two different skills.

### 11. credit-metering: AGING
- `references/payment-providers.md:30-32` presents Lemon Squeezy as a peer. Stripe Managed Payments went GA on 22 Apr 2026, LS says it is moving users there, and the LS SDK was last published Nov 2024 ([LS 2026 update](https://www.lemonsqueezy.com/blog/2026-update), [Stripe Managed Payments changelog](https://docs.stripe.com/payments/managed-payments/changelog)).
- `references/database-schemas.md:11,60-62` files PlanetScale under MySQL. PlanetScale now also offers Postgres.

### 12. who-to-sell-to: STALE citations
- `references/frameworks.md:71` says Retool's "first two guesses died, the third worked". The source describes two simultaneous wrong assumptions ([First Round, Jan 2023](https://review.firstround.com/retools-path-to-product-market-fit-lessons-for-getting-to-100-happy-customers-faster/)).
- `frameworks.md:7`: the PostHog article title is wrong ([PostHog](https://posthog.com/newsletter/ideal-customer-profile-framework)). None of the seven sources has a URL or checked date.

### 13. social-sharing: AGING
- `SKILL.md:81-82` hardcodes 1200x630 with no date or source. It still meets LinkedIn's minimum.
- Missing the `opengraph-image` file convention, which fails the build above 8 MB ([Next.js docs](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/opengraph-image)). Also missing: Google now uses `og:image` for Search and Discover thumbnails (2 Mar 2026 entry in Search Central updates).
- X's card documentation page returns 404. Validate with a real share instead.

### 14. Minor or none
- **ai-cost-audit:** no stale facts. The formula misses pricing factors: prompt-size tiers, cache multipliers that differ by model, fast, flex and priority tiers, and residency uplifts ([Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI pricing](https://developers.openai.com/api/docs/pricing)).
- **rate-limit:** Upstash allows a request through on timeout (5 s default). `ephemeralCache` is on by default and affects the tests ([Upstash features](https://upstash.com/docs/redis/sdks/ratelimit-ts/features)).
- **product-experiments:** in PostHog, `getFeatureFlag()` is the exposure event ([PostHog exposures](https://posthog.com/docs/experiments/exposures)).
- **skill-creator:** add the [Agent Skills spec](https://agentskills.io/specification) fields. Note that non-spec keys fail on claude.ai upload. Add `claude plugin eval`.
- **fundraising, product-launch:** no false claims. They need dated facts: YC deal terms from [ycombinator.com/deal](https://www.ycombinator.com/deal), and Product Hunt posting rules ([PH help](https://help.producthunt.com/en/articles/479557-how-to-post-a-product)).
- **performance-diagnosis, mobile-first, humanize, landing-page:** current. Sources need checked dates.
- **image-editing, deploy-check, landing-copy, interface-design, ui-copy, readme, changelog, product-spec, product-teardown, decision-doc, user-insights:** no volatile claims.

---

## 3. What is redundant or weak

Judged against QUALITY.md's first line: a skill "should change how an agent works, not merely remind it what a competent agent already knows".

### Merge
- **landing-copy into landing-page.** Both fire on "improve my landing page". landing-page's `references/architecture.md` proof-by-claim table and review lenses repeat landing-copy's claim and proof ledger (`landing-copy/SKILL.md:41-52`, `references/claim-first.md:34-50`). Make copy and positioning a mode of landing-page. Keep `claim-first.md` and `guide.md` as references. Cost: landing-copy has 57 installs and landing-page has 2. Existing local installs keep working. The new slug matches the broader job people search for.
- **Supabase guidance into one owner.** auth-implementation step 7, `references/clerk.md` and `references/supabase-auth.md` duplicate supabase's RLS, grants and SSR guidance. The grants change would need fixing in both. supabase owns it, and auth-implementation links to it.
- **One PostHog adapter.** `analytics/references/posthog.md` and `product-experiments/references/posthog.md` are two adapters. product-experiments reads like it didn't know the other exists. Share one.
- **Pricing experiments.** The "Experiment safely" section in `payments-with-dodo/references/implementation-guide.md:70-72` is a weaker copy of product-experiments. Link instead.

### Drop
- **interface-design.** It deliberately removes every opinion ("novelty is not a goal", "do not force ..."), which leaves what a frontier model already does when asked to build UI. 5 installs. Competes with `anthropics/skills frontend-design` (1.07M), taste-skill (730K) and impeccable (385K), plus the design skills you already use. A rewrite would need a point of view. Your personal `tushar-design` has one, but it is personal. Remove the routes to it from landing-page.
- **product-teardown.** Generic apart from its capture protocol: date, viewport, auth state, states covered. 5 installs. `competitor-profiling` has 100K. Move the capture protocol into landing-page's audit mode.

### Rewrite
- **ai-product-development.** The 10-step workflow is a competent generic checklist. Only two lines carry judgment models skip: re-authorize at tool execution time (`SKILL.md:18`) and reserve then settle usage (`SKILL.md:19`). The one concrete reference is the stale one. Rebuild around those two judgments plus evals (or route evals to taste-evals). Send SDK shapes to Vercel's skill.
- **agent-instructions.** The valuable knowledge for this job in November 2026 is which file each agent loads, in what order, with which caps. The skill has none of it. Its command-verification taxonomy is good and matches readme's.
- **demo-video.** Decide which tool it teaches. Your own practice moved to HyperFrames, and Remotion's official skill (744K) owns Remotion's API. Keep the viewer, claim, proof and render-verification layer, which is the differentiated part. Route code to the engine's skill. Add the license check.

### Weak but keep
- **decision-doc:** a generic ADR that a frontier model produces unprompted. Weight sensitivity is the one sharp line. Keep for its 51 installs. First to cut if the catalog shrinks again.
- **deploy-check:** mostly generic. Its value is restraint: don't push, don't print secrets, rollback doesn't undo sent mail. Tested, 61 installs.
- **product-spec:** generic scaffolding. `mattpocock/to-prd` has 351K. The vertical-slice trace earns its place.
- **cold-outreach:** without the deliverability rules it is a polite checklist. Restoring them (stale #7) is what makes it worth keeping.
- **skill-creator:** overlaps Anthropic's `skill-creator` (423K). Keep because it is the catalog's own authoring contract and is portable across runtimes.

### Strong, keep as is
credit-metering, payments-with-dodo, user-insights, who-to-sell-to, humanize, ui-copy, mobile-first, performance-diagnosis, product-experiments, rate-limit, ai-cost-audit, image-editing, readme, changelog, social-sharing. Each encodes failure modes frontier models still get wrong unprompted: ledger reservations, transactional webhook inboxes, censoring in retention, the approver of the money, over-correction in prose, filtered-zero versus first-use states, page height not being a target, exposure versus evaluation, per-endpoint outage policy.

### Pairs checked and kept separate
- product-spec and decision-doc: building versus choosing.
- product-launch and changelog: distribution versus release copy. product-launch should route "announce what shipped" to changelog.
- user-insights and who-to-sell-to: complementary. who-to-sell-to should route to user-insights when event data exists.
- readme and agent-instructions: different readers, shared verification labels.
- search-ready and social-sharing: keep both, but remove social previews from search-ready.
- credit-metering, payments-with-dodo and ai-product-development: they cross-reference reservation and settlement rather than duplicate it.

---

## Method and limits

- Staleness: three agents split the 34 skills by domain. Each read every SKILL.md and reference file, listed each volatile claim with file:line, and checked it against primary sources on 4 Nov 2026. The six claims that drive the top of the ranking were checked again independently.
- Overlap and quality: entry points read side by side. Competitor install counts from `https://www.skills.sh/api/search` on 4 Nov 2026 ([`evidence/skills-sh.md`](evidence/skills-sh.md)).
- Additions: mined from local history. The private evidence is outside this repo.
- Not done: no skill was run end to end in this audit, so "weak" means weak on reading, not on a failed eval. None of the eval prompts in `skill-evals.json` would catch API drift, because they test behavior, not currency.
