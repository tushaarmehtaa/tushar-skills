# Stale-claim audit: AI-adjacent slashskills

Audit date: 4 Nov 2026. Repo: `the audit worktree` (branch `claude/skill-audit-807de4`, read-only).
Every "current truth" below was checked live on 4 Nov 2026 against a primary source (provider docs, npm registry, changelogs), unless another date is given.
Status key: CURRENT (right today), STALE (wrong today), AGING (true but superseded or likely to bite), UNVERIFIABLE.

The `plugins-labs/skills/<slug>` copies of all eight skills are byte-identical to the root copies (`diff -r`), so every finding applies to both.

## Headline

The Aug rebuild already stripped nearly all model names and prices, which is why most skills score well. The damage sits in **API shapes and runtime conventions**, not prices:

1. `ai-product-development/references/streaming.md` teaches the AI SDK 5/6 API surface. AI SDK 7 shipped 25 Jun 2026, six weeks *before* the rebuild, and is now 7.0.162. Two of its changes break the reference's own billing logic.
2. `agent-instructions` predates Claude Code reading `AGENTS.md` natively (v2.1.277, 18 Sep 2026). Following the skill now can silently stop Claude Code from loading an existing `AGENTS.md`.
3. `credit-metering` treats Lemon Squeezy as a peer provider while it winds down toward Stripe Managed Payments, and still files PlanetScale under MySQL.
4. `demo-video` never mentions Remotion's company license, a commercial obligation that the skill should surface before rendering for a company.

Versions on 4 Nov 2026 (npm registry, `npm view`): `ai` 7.0.162, `@ai-sdk/react` 4.0.166, `@ai-sdk/anthropic` 4.0.96, `remotion`/`@remotion/cli`/`@remotion/media` 4.0.540, `stripe` 23.1.0, `dodopayments` 2.61.1, `@lemonsqueezy/lemonsqueezy.js` 4.0.0 (last published 5 Nov 2024), `@anthropic-ai/sdk` 1.4.0 (1.0.0 on 21 Oct 2026), `openai` 7.50.0, `hyperframes` 0.9.12 (HeyGen), `skills` CLI 1.7.6, `@anthropic-ai/claude-code` 2.1.318.
Release dates (npm `time`): `ai` 5.0.0 on 31 Jul 2025, 6.0.0 on 22 Dec 2025, 7.0.0 on 25 Jun 2026. Latest `ai` on 8 Aug 2026 was 7.0.58.

---

## 1. ai-product-development

Files: `ai-product-development/SKILL.md` (35 lines), `references/streaming.md` (103 lines).

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "AI SDK UI changed substantially in v5, and older `ai/react`... should not be copied" (frames v5 as the current line) | references/streaming.md:3 | STALE | Current major is AI SDK 7 (`ai` 7.0.162, `@ai-sdk/react` 4.x). v7 was already out at the 7-8 Aug rebuild. v7 is ESM-only (CommonJS removed) and requires Node 22+. | https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0 (4 Nov 2026); npm registry `npm view ai time` (4 Nov 2026) |
| "Current AI SDK patterns use `maxOutputTokens` and `toUIMessageStreamResponse()` for chat" | references/streaming.md:24 | STALE (half) | `maxOutputTokens` is current. `result.toUIMessageStreamResponse()` and the other `to*Response`/`pipe*` result methods are **deprecated in v7** and marked for removal in the next major. Replacement: `createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) })`. The official chatbot guide now uses only the new form. | migration-guide-7-0 "Stream Response Helpers"; https://ai-sdk.dev/docs/ai-sdk-ui/chatbot (4 Nov 2026) |
| `return result.toUIMessageStreamResponse();` | references/streaming.md:55 | STALE | Deprecated, as above. Still runs with a warning. | same |
| `onFinish: async ({ usage, finishReason }) => settleUsage(...)` | references/streaming.md:47-48 | STALE + billing bug | v7 renamed `onFinish` to `onEnd` (`onFinish` is a deprecated alias). **`usage` semantics flipped:** in v7 `usage` is total across all steps. In v5/v6 `usage` was final-step-only and `totalUsage` held the sum. Settling credits on `usage` under-bills multi-step tool runs on v5/v6. The skill says "adapt callback names" but never warns about the usage meaning. v7 also moved `cachedInputTokens`/`reasoningTokens` to `inputTokenDetails.cacheReadTokens` / `outputTokenDetails.reasoningTokens`. | migration-guide-7-0 "Lifecycle Events", "Multi-Step Result Shape", "Usage and Result Shape Changes" (4 Nov 2026) |
| `onAbort` callback, `abortSignal` option | references/streaming.md:46,50 | CURRENT | Both documented, not deprecated. | https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-text (4 Nov 2026) |
| `messages: await convertToModelMessages(...)` | references/streaming.md:44 | CURRENT | Async and awaited in current docs. | ai-sdk.dev/docs/ai-sdk-ui/chatbot (4 Nov 2026) |
| No `system`/`instructions` shown; v7 renamed `system` to `instructions` | references/streaming.md:42-53 (implicit) | AGING | Any agent extending this example with `system:` gets the deprecated name. | migration-guide-7-0 "`system` Renamed to `instructions`" |
| `z.array(z.custom<UIMessage>()).max(100)` as message validation, with verification "Invalid message shapes ... are rejected" | references/streaming.md:31, :98 | AGING (correctness) | `z.custom<T>()` with no predicate accepts any value, so the claimed shape rejection never happens. AI SDK ships `validateUIMessages` / `safeValidateUIMessages` for this. | https://ai-sdk.dev/docs/reference/ai-sdk-core/validate-ui-messages (search hit 4 Nov 2026) |
| `useChat` from `@ai-sdk/react`, `DefaultChatTransport`, no input state, status `submitted/streaming/ready/error`, `regenerate`, `stop` | references/streaming.md:63-85 | CURRENT | All confirmed. | https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-chat (4 Nov 2026) |
| Migration list: `ai/react`, `handleInputChange`, `isLoading`, `toDataStreamResponse`, `maxTokens` | references/streaming.md:93 | AGING | List covers v4 to v5 only. Missing v6 to v7 renames (`onFinish`, `system`, `fullStream` to `stream`, `to*Response`, `experimental_*` removals, ESM-only). Vercel ships a migration skill: `npx skills add vercel/ai --skill migrate-ai-sdk-v6-to-v7`. | migration-guide-7-0 (4 Nov 2026) |
| "Detect the installed major version before using an API example" | SKILL.md:26 | CURRENT (mitigation) | Correct instruction. It does not offset the reference calling a deprecated API "current". | n/a |

QUALITY.md: hardcodes a version-specific API example with no date and labels it "current". That is the exact violation the contract names. No live-docs step for the SDK (the version check helps but does not tell the agent to read that major's docs).

Quality note: SKILL.md is mostly a competent generic checklist. Two items carry real specialist judgment a frontier model would often skip: execution-time re-authorization inside tool handlers (SKILL.md:18) and reservation-and-settlement for usage charging (SKILL.md:19). The streaming reference is the only concrete part and it is the stale part. No explicit mode routing (build vs audit) despite the description promising "audit".

---

## 2. agent-instructions

File: `agent-instructions/SKILL.md` (119 lines). No references.

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "`AGENTS.md` for agents that follow directory-scoped AGENTS instructions; `CLAUDE.md` for Claude Code project memory" | SKILL.md:25-26 | STALE (by consequence) | Since Claude Code v2.1.277 (released 18 Sep 2026), Claude Code reads `AGENTS.md` natively, **but only when no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists in cwd or above**. If both exist, Claude reads only `CLAUDE.md`. So creating a `CLAUDE.md` for a repo that already has `AGENTS.md` now silently drops the `AGENTS.md` content for Claude Code unless `CLAUDE.md` imports it with `@AGENTS.md`. The skill has no such warning. | https://code.claude.com/docs/en/memory "AGENTS.md" section (4 Nov 2026); npm `@anthropic-ai/claude-code` time for 2.1.277 = 2026-09-18 |
| "Do not create parallel vendor files unless the user asks" | SKILL.md:21 | CURRENT, under-explained | Now more important: Cursor and Claude Code both read `AGENTS.md`, so one file often covers three runtimes. | Cursor + Claude Code docs below |
| `.cursor/rules/*.mdc` | SKILL.md:27 | CURRENT | "Project rules must use the `.mdc` extension"; plain `.md` in `.cursor/rules` is ignored; frontmatter `description`, `globs`, `alwaysApply`; subfolders allowed. | https://cursor.com/docs/context/rules (4 Nov 2026) |
| (omission) Cursor reads `AGENTS.md` at root and in subdirectories, nested ones take precedence | n/a | AGING | Skill never says this, so it may create a Cursor rule duplicating `AGENTS.md`. | cursor.com/docs/context/rules (4 Nov 2026) |
| CLAUDE.md "durable project memory" with no size or scoping guidance | SKILL.md:78-80 | AGING | Claude Code docs: target under 200 lines per CLAUDE.md; `.claude/rules/*.md` with `paths:` frontmatter for path-scoped rules; `@path` imports (max 4 hops); subdirectory CLAUDE.md loads on demand; `CLAUDE.local.md` for personal, gitignored. | code.claude.com/docs/en/memory (4 Nov 2026) |
| (omission) Codex specifics | n/a | AGING | Codex walks root to cwd, one file per dir, `AGENTS.override.md` beats `AGENTS.md`, `project_doc_fallback_filenames`, combined cap `project_doc_max_bytes` = 32 KiB by default. The skill's normal eval case targets Codex. | https://learn.chatgpt.com/docs/agent-configuration/agents-md (redirected from developers.openai.com/codex/guides/agents-md, 4 Nov 2026) |
| "confirm the current supported format in Cursor's official documentation before creating one" / step 5 "check runtime-specific syntax against ... current official runtime documentation" | SKILL.md:84, :117 | CURRENT | Good live-verification rule; it is why the Cursor claim survives. Not extended to Claude Code or Codex loading rules. | n/a |

QUALITY.md: verification step is strong (command labels executed / partially / documented-only / stale). Gap: the runtime-loading semantics are asserted from memory for Claude Code and AGENTS.md; only Cursor gets a "check the docs" instruction.

Quality note: the command-verification taxonomy and "nearest scoped file wins, don't duplicate root guidance" are good. But the most valuable specialist knowledge for this job in Nov 2026 is the cross-runtime loading matrix (which file each agent reads, precedence, shadowing, size caps), and the skill has none of it. A frontier model would produce most of the rest unprompted.

---

## 3. credit-metering

Files: `credit-metering/SKILL.md` (35), `references/database-schemas.md` (74), `references/payment-providers.md` (57).

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| Lemon Squeezy presented as a peer provider: "Use the current Lemon Squeezy checkout API/SDK" | references/payment-providers.md:30-32 | AGING (strong) | Stripe acquired LS in 2024. LS co-founder (16 Apr 2026): the team is building Stripe Managed Payments and aims to give LS users "an easy way to migrate". Stripe Managed Payments went GA on 22 Apr 2026 in 39 countries. `@lemonsqueezy/lemonsqueezy.js` last published 5 Nov 2024. The skill should tell the agent to check LS status and flag the migration path, and to consider Managed Payments for new builds. | https://www.lemonsqueezy.com/blog/2026-update (dated 16 Apr 2026, read 4 Nov 2026); https://docs.stripe.com/payments/managed-payments/changelog (4 Nov 2026); npm registry |
| LS `custom_data` carries account/user ID | references/payment-providers.md:32 | CURRENT (wording loose) | Sent as `checkout_data.custom` (API) or `checkout[custom][...]` (link); returned in webhooks as `meta.custom_data`; values come back as strings. | https://docs.lemonsqueezy.com/help/checkout/passing-custom-data (4 Nov 2026) |
| Stripe: Checkout Session + server-owned `price`, "current successful-payment event appropriate to the checkout mode and payment status", verify `stripe-signature` over raw body | references/payment-providers.md:26-28 | CURRENT | `checkout.session.completed` plus `checkout.session.async_payment_succeeded` for delayed methods; check `payment_status != 'unpaid'`; `Stripe-Signature` + `constructEvent` on raw body. | https://docs.stripe.com/checkout/fulfillment.md?ui=full-page (4 Nov 2026) |
| (omission) Stripe native credits | n/a | AGING | Stripe has Billing Credit Grants (monetary only, priority, expiry, price-scoped) and `billing.credit_grant.*` webhooks; Stripe docs now run a "migrate usage-based billing to Metronome" track. The skill names Dodo's native wallet as a source-of-truth decision but not Stripe's. | https://docs.stripe.com/api/billing/credit-grant/object ; https://docs.stripe.com/billing/subscriptions/usage-based/migrate-to-metronome/scope-your-migration (4 Nov 2026) |
| Dodo: official `dodopayments` SDK, Checkout Sessions API, `product_cart`, metadata | references/payment-providers.md:36 | CURRENT | `client.checkoutSessions.create({ product_cart: [{ product_id, quantity }] })`; `product_cart` required, max 20 items; `metadata` optional. SDK 2.61.1. | https://docs.dodopayments.com/api-reference/checkout-sessions/create (4 Nov 2026) |
| "Dodo also has provider-managed credit capabilities; decide deliberately whether the application ledger or Dodo wallet is the source of truth" | references/payment-providers.md:36 | CURRENT, undated | Dodo Credit-Based Billing: grants, meter deductions FIFO, expiry, rollover, four overage modes, per-customer ledger, `credit.*` webhooks. Dodo "doesn't block usage when a balance reaches zero", so the app must still gate. Add that caveat. | https://docs.dodopayments.com/features/credit-based-billing (4 Nov 2026) |
| Section "MySQL and PlanetScale" | references/database-schemas.md:11, :60-62 | AGING | PlanetScale now offers three engines: Vitess (MySQL), Neki (sharded Postgres) and Postgres. A PlanetScale Postgres project needs the PostgreSQL variant. FK constraints are GA on unsharded Vitess (since Feb 2024), so "verify foreign-key support" is still the right instruction. | https://planetscale.com/docs/vitess/terminology ; https://planetscale.com/docs/vitess/foreign-key-constraints (4 Nov 2026) |
| MongoDB "replica-set transaction" | references/database-schemas.md:66 | CURRENT | Transactions supported on replica sets and sharded clusters. | https://www.mongodb.com/docs/manual/core/transactions/ (4 Nov 2026) |
| `alter table ... add column if not exists ..., add constraint users_credit_balance_nonnegative ...` | references/database-schemas.md:26-28 | Not stale; correctness nit | `ADD CONSTRAINT` has no `IF NOT EXISTS`, so the migration is not re-runnable despite the column guard. | PostgreSQL docs (general knowledge, not time-sensitive) |

QUALITY.md: compliant. The provider reference says "verify API/event names against current primary documentation" (payment-providers.md:3). Shortfall: no dated status note on LS; Dodo credit claim undated.

Quality note: genuinely specialist. Reserve/capture/release, ledger idempotency, durable-inbox-before-ack, "don't always return 200", unique `(promo_id, user_id)`, conditional `where credit_balance >= amount` are failure modes frontier models still get wrong unprompted. Routes by detected database and provider. Best-structured of the eight.

---

## 4. demo-video

Files: `demo-video/SKILL.md` (151), `references/cheatsheet.md` (71), `audio.md` (81), `explainer-writing.md` (23), `primitives.md` (116).

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| (omission) Remotion licensing | whole skill | STALE (missing commercial obligation) | Free only for individuals, for-profit orgs with up to 3 employees, non-profits, and evaluation. Others need a Company License (remotion.pro). CLI gained `--license-key` (rm_sec_ keys, usage events) and `--is-production` in v4.0.539. LICENSE.md says the license "will slightly change" in Remotion 5.0. A skill that scaffolds and renders for companies should check eligibility before rendering. | https://github.com/remotion-dev/remotion/blob/main/LICENSE.md ; https://www.remotion.dev/docs/cli/still (page dated 30 Oct 2026, read 4 Nov 2026) |
| `npx remotion compositions / studio / still <id> --frame=<n> out/review.png / render <id> out/video.mp4` | references/cheatsheet.md:53-56 | CURRENT | All valid on 4.0.540. `still` default frame 0; multiple stills now via `render --frames=0,30,90` (v4.0.502). | https://www.remotion.dev/docs/cli/still ; https://www.remotion.dev/docs/cli/compositions (4 Nov 2026) |
| `spring({ frame, fps, config: { damping, stiffness, mass } })`, `interpolate(..., { extrapolateLeft/Right: "clamp" })`, `useVideoConfig`, `AbsoluteFill` | references/cheatsheet.md:10-40, primitives.md:18 | CURRENT | Unchanged in Remotion 4.0.x; no Remotion 5 on npm yet. | npm registry (4 Nov 2026) |
| "When using Remotion audio components, verify the installed API and whether volume callbacks receive source-relative or composition-relative frames" | references/audio.md:26 | CURRENT (hedged), AGING detail | `remotion`'s `<Audio>` is now `<Html5Audio>`; docs say "For new audio usage, prefer `<Audio>` from `@remotion/media`". Volume callbacks are "no longer recommended"; use `useCurrentFrame()` + `interpolate()`. The hedge protects the agent but the skill could name the current component. | https://www.remotion.dev/docs/audio (4 Nov 2026) |
| "Verify asynchronous media and data use Remotion's supported render-delay mechanism" | references/cheatsheet.md:66 | CURRENT | `delayRender()`/`continueRender()`; `--timeout` default 30000 ms. | remotion.dev/docs/cli/still (4 Nov 2026) |
| (omission) official Remotion agent skill | n/a | AGING | Remotion publishes `remotion-best-practices` (`npx skills add remotion-dev/skills`). The skill could route API specifics there instead of carrying its own snippets. | https://www.remotion.dev/docs/ai/skills (search hit 4 Nov 2026) |
| (divergence) HyperFrames | whole skill | AGING / inconsistency | The repo skill is Remotion-only. The user's installed copy at `~/.agents/skills/demo-video/SKILL.md` and the global `~/.claude/CLAUDE.md` describe "Remotion + HyperFrames", "10-15 scenes", "installs both skill sets". HyperFrames is HeyGen's open-source HTML-to-MP4 framework (`hyperframes` 0.9.12) and the user has a `remotion-to-hyperframes` skill installed. Users of the catalog version and the user's own machine get different skills under one name. | npm `hyperframes` (repo heygen-com/hyperframes, 4 Nov 2026); local files |

QUALITY.md: "select compatible current versions rather than copying pinned versions" (SKILL.md:76) and "Confirm every API against the versions installed" (cheatsheet.md:3) are the right live-verification hooks. Shortfall: commercially consequential licensing is never raised (QUALITY.md: stop for commercially consequential changes). SKILL.md is 151 lines and largely a production checklist.

Quality note: mostly generic video-production advice (viewer, claim, proof, captions, safe areas). Proof-led beats and "never animate fixture data as customer proof" are useful. The code primitives are trivial for a frontier model. Little Remotion-specific judgment (no OffthreadVideo vs Video choice, no `@remotion/media`, no Lambda/render-cost guidance, no license check).

---

## 5. ai-cost-audit

Files: `ai-cost-audit/SKILL.md` (73), `references/model-inventory.md` (80), `references/unit-economics.md` (131).

No model names, IDs or prices anywhere. unit-economics.md:3 states it "intentionally contains no model prices or universal margin benchmarks". SKILL.md:28 and :64 require official-source prices with URL and retrieval date. This is the model QUALITY.md behavior.

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| Per-operation formula: single `input_rate`, `cache_read_rate`, `cache_write_rate`, `output_rate`, `reasoning_rate` per path | references/unit-economics.md:33-40 | AGING | Current pricing has dimensions the formula does not prompt for: (a) **prompt-size tiers per request**: Claude Haiku 5.5 charges more for prompts over 100,000 tokens, counted including cache reads/writes; OpenAI flagships charge 2x input and 1.5x output above 272K. (b) **cache multipliers vary by model**: Anthropic reads are 0.1x base, but 0.05x on Opus 5.5/Sonnet 5.5 and 0.025x on Fable 5.1/Mythos 5.1; 5-min write 1.25x, 1-hour write 2x. (c) **processing tiers**: Anthropic fast mode (premium, not batchable); OpenAI Standard/Batch/Flex/Fast (2x, renamed from Priority 30 Jul 2026)/Ultrafast (6x). (d) **residency uplifts**: Anthropic `inference_geo: "us"` 1.1x on Claude 4.6+; OpenAI regional processing +10% for models released on/after 5 Mar 2026. (e) per-call server-tool fees and tool-definition token overhead. | https://platform.claude.com/docs/en/about-claude/pricing (4 Nov 2026); https://developers.openai.com/api/docs/pricing (4 Nov 2026) |
| "Record ... region/tier/currency, and special terms such as cached input, reasoning tokens, batch" | SKILL.md:28 | CURRENT | Covers (c) and (d) in spirit. Does not name prompt-size tiers. | as above |
| `reasoning_cost = billed_reasoning_units × reasoning_rate` | references/unit-economics.md:38 | CURRENT (structure) | Reasoning tokens bill at the output rate at Anthropic and OpenAI; a separate rate is harmless but can mislead. | same pricing pages |
| "Model provider-specific write/read rules, TTLs, minimum cacheable length ... from current documentation" | references/unit-economics.md:80 | CURRENT | Correct to defer. Anthropic now also offers automatic caching via a top-level `cache_control`. | platform.claude.com pricing "Prompt caching" (4 Nov 2026) |
| "For batch, verify current eligibility, completion window ... and discount" | references/unit-economics.md:93 | CURRENT | Anthropic Batch 50%; OpenAI Batch about 50%; Anthropic fast mode not batchable. | pricing pages above |

QUALITY.md: fully compliant on time-sensitive facts. Modes, evidence classes, reconciliation, and verification are explicit.

Quality note: above average. Evidence hierarchy, reconcile-to-invoice with a residual, retry/fallback amplification, and "no downgrade from task labels" are disciplines frontier models skip. Weakness: by refusing all specifics it also omits the *checklist of pricing dimensions* that changed in 2026, so an agent may fetch one rate per model and miss tiered or multiplier pricing.

---

## 6. skill-creator

Files: `skill-creator/SKILL.md` (137), `references/guide.md` (160).

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "Use the repository's frontmatter contract" (no spec link); example frontmatter `name`, `description`, `license` | SKILL.md:64, guide.md:27-31 | CURRENT, AGING by omission | Agent Skills spec fields: `name` (1-64, lowercase alnum + hyphens, no leading/trailing/double hyphen, must match dir), `description` (1-1024), `license`, `compatibility` (max 500), `metadata` (string map), `allowed-tools` (experimental). Validator `skills-ref validate`. Repo validator (`scripts/check-skill.mjs:20-22`) enforces name/desc limits but not reserved words. Anthropic's best-practices also forbid `anthropic`/`claude` in names and XML tags. | https://agentskills.io/specification ; https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices (4 Nov 2026) |
| "within the repository's line limit" | SKILL.md:116 | CURRENT | Spec and Anthropic both recommend SKILL.md under 500 lines and under 5000 tokens. | same |
| "Add a `Contents` section near the top of reference files longer than 100 lines" | SKILL.md:58, :121 | CURRENT | Matches Anthropic best practices exactly. | best-practices page (4 Nov 2026) |
| "Runtimes may shorten catalog descriptions as more skills are installed" | SKILL.md:66 | CURRENT | Claude Code truncates combined `description` + `when_to_use` at 1,536 characters in the listing; the repo's own Codex catalog-budget experiment (workspace/seo-newsroom/research/2026-09-02-codex-skill-catalog-budget.md) shows the same pressure. | https://code.claude.com/docs/en/skills (4 Nov 2026) |
| "avoid runtime branding unless the workflow truly depends on that runtime" | SKILL.md:76 | CURRENT, under-specified | Claude Code accepts extension fields (`when_to_use`, `disable-model-invocation`, `user-invocable`, `context: fork`, `paths`, `model`, `effort`, ...). Uploads to claude.ai or the Skills API hard-fail on non-spec keys. A portability-focused skill should say so. | code.claude.com/docs/en/skills (4 Nov 2026) |
| Behavioral evals "When feasible, forward-test the package in a clean context" | SKILL.md:96-112 | CURRENT, AGING by omission | Claude Code now has `claude plugin eval` (with/without plugin, graders, CI threshold) and `/skill-doctor` (context cost and usage, v2.1.252+). The repo itself used `claude plugin eval` (workspace/seo-newsroom/research/2026-09-15-changelog-plugin-eval.md). | code.claude.com/docs/en/skills (4 Nov 2026) |

QUALITY.md: compliant; no volatile facts hardcoded; validation steps concrete.

Quality note: solid, and its improve/merge diagnostics (trigger vs body vs output vs verification) are useful. Much of it overlaps Anthropic's published best practices and Anthropic's own `skill-creator` plugin, which a frontier model already knows. It would gain most from naming the spec fields, portability failure (non-spec keys), and the available eval harnesses.

---

## 7. humanize

Files: `humanize/SKILL.md` (93), `references/patterns.md` (65), `formats.md` (39), `evaluation.md` (40).

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| Google developer style guide: active voice URL | references/evaluation.md:35 | CURRENT | HTTP 200 | https://developers.google.com/style/voice (4 Nov 2026) |
| GOV.UK identify user needs URL | references/evaluation.md:36 | CURRENT | HTTP 200 | https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/plan-manage-content/identify-user-needs/ (4 Nov 2026) |
| Mailchimp voice and tone URL | references/evaluation.md:37 | CURRENT | HTTP 200 | https://styleguide.mailchimp.com/voice-and-tone/ (4 Nov 2026) |
| Orwell essay URL | references/evaluation.md:38 | CURRENT | HTTP 200 | https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/ (4 Nov 2026) |
| Sibling skills `landing-copy`, `cold-outreach`, `readme`, `ui-copy`, `remove-ai-slop` | SKILL.md:15-16 | CURRENT | All exist in repo root. | local |
| "Do not claim that a detector can determine who or what wrote the text" | SKILL.md:27 | CURRENT | Not time-sensitive. | n/a |

QUALITY.md: sources lack retrieval dates (minor). No volatile claims.

Quality note: good specialist judgment. Evidence tiers, protecting hedges and passive voice where they carry meaning, over-correction guard, and "never invent a detail to make it vivid" counter exactly what frontier models do when asked to "humanize". Proportional output for short edits.

---

## 8. image-editing

Files: `image-editing/SKILL.md` (37), `references/edit-record.md` (28).

| Claim | file:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "If using an API, verify the requested model ID, edit endpoint, supported parameters, and account access in current official documentation" | SKILL.md:23 | CURRENT | Correct deferral. Current OpenAI image models: gpt-image-2.5-sunburst, gpt-image-2.5-flare, gpt-image-2, gpt-image-1.5, gpt-image-1-mini, chatgpt-image-latest; billed per token by modality; cached input for GPT Image 2/2.5 only through the Responses API. | https://developers.openai.com/api/docs/pricing (4 Nov 2026) |
| No model names, prices or endpoints hardcoded | whole skill | CURRENT | n/a | n/a |
| Site proof for this skill names `gpt-image-2.5-sunburst` (run dated 10 Oct 2026) | site/lib/skill-proof.json:1211 | CURRENT (dated observation) | Model still listed. Outside the skill package. | developers.openai.com/api/docs/pricing (4 Nov 2026) |

QUALITY.md: compliant; exemplary handling of unavailable tools and of inspection vs approval.

Quality note: narrow but real judgment: edit from the latest approved output, keep the identity reference attached, never promote a failed draft, two corrective retries, OCR as supporting evidence only. Frontier models routinely re-edit drifted drafts and declare success, so this changes behavior.

---

## Evals and QUALITY.md

- `QUALITY.md` (repo root) requires: "Date and cite time-sensitive claims from primary sources, or require live verification at execution time." It is itself undated and makes no time-sensitive claims.
- `evals/` contains only `changelog` cases. None of the eight audited skills has a runnable eval directory.
- `skill-evals.json` has the three required prompt strings (normal, ambiguous, risk) for all eight. None of the eight has a `runtime-verification.json` record, so all remain `untested` per QUALITY.md. None of the eval prompts would catch the AI SDK 7 drift or the AGENTS.md shadowing, because they test behavior, not API currency.
- `CONTRIBUTING.md:55` repeats the QUALITY.md contract; no CI check flags undated version-specific code samples.

## Ranking (1 = most wrong today)

| Rank | Skill | Reason | Fix effort |
|---|---|---|---|
| 1 | ai-product-development | Streaming reference calls deprecated AI SDK 7 APIs "current" and settles billing on a `usage` field whose meaning flipped between v6 and v7. | M |
| 2 | agent-instructions | Predates Claude Code reading `AGENTS.md` (18 Sep 2026); its runtime split can make a new `CLAUDE.md` shadow an existing `AGENTS.md`. Missing Cursor/Codex loading rules. | S |
| 3 | credit-metering | Lemon Squeezy shown as a peer while it moves users to Stripe Managed Payments (GA 22 Apr 2026); PlanetScale filed under MySQL only; Stripe credit grants unmentioned. Core ledger logic is current. | S |
| 4 | demo-video | Remotion APIs and CLI are current, but the company license is never raised, audio component guidance trails `@remotion/media`, and the catalog copy diverges from the user's HyperFrames-based local copy. | S to M |
| 5 | ai-cost-audit | No stale facts; formulas omit 2026 pricing dimensions (prompt-size tiers, per-model cache multipliers, fast/flex/ultrafast tiers, residency uplift). | S |
| 6 | skill-creator | Consistent with the Agent Skills spec; lacks spec fields, non-spec-key portability failure, and the newer eval tooling. | S |
| 7 | humanize | No volatile claims; four source URLs resolve; sources undated. | S (trivial) |
| 8 | image-editing | No volatile claims; defers every model fact to live verification. | none |
