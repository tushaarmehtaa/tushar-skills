# slashskills

**workflows saved as Agent Skills.**

Reusable SKILL.md workflows from real projects. Install them in Codex, Claude Code, or Cursor; see what each skill needs before installing.

The directory contains 34 focused skills. Each one owns a meaningful outcome rather than a single code snippet.

**[Browse the directory →](https://www.slashskills.xyz)**

[![skills.sh installs](https://skills.sh/b/tushaarmehtaa/tushar-skills)](https://www.skills.sh/tushaarmehtaa/tushar-skills)

## Agent Skills, not runtime-specific prompts

Each directory is a self-contained [Agent Skills](https://agentskills.io) package: a standard `SKILL.md` plus any references needed to run the workflow. The package format is shared, while installation, invocation, and available tools still differ by runtime.

Skill pages render the complete package, including every bundled Markdown reference. Links from `SKILL.md` into specialist guidance stay on the corresponding file and heading, so the directory view is not a shortened preview of the installed skill.

The public catalog shows required access and supported surfaces.

[`QUALITY.md`](./QUALITY.md) defines the interaction, evidence, execution, and evaluation standard every package is expected to meet.

## Developer tools

- [Claude Code plugins](docs/claude-plugin.md): `slashskills` holds the 5 skills tested in Claude Code and is the one submitted to Anthropic's plugin directory. `slashskills-labs` holds the other 30.
- [Web search with Exa](docs/web-search.md): connect Exa to the eight skills that research the web.
- [Skill package checker](docs/skill-check.md): inspect your own SKILL.md packages locally.
- [Machine-readable catalog](https://www.slashskills.xyz/skills.json) and [agent-readable index](https://www.slashskills.xyz/llms.txt).

## Install

Select a package, runtime, and scope in the directory installer. For a deterministic global install, target the runtime explicitly:

```bash
# Codex
npx skills add tushaarmehtaa/tushar-skills --skill <slug> -g -a codex -y

# Claude Code
npx skills add tushaarmehtaa/tushar-skills --skill <slug> -g -a claude-code -y

# Cursor
npx skills add tushaarmehtaa/tushar-skills --skill <slug> -g -a cursor -y
```

Omit `--skill <slug>` to install every skill. See the runtime guides for project-scoped installs, invocation, updates, removal, reload behavior, and known limitations:

- [Codex guide](https://www.slashskills.xyz/guides/codex)
- [Claude Code guide](https://www.slashskills.xyz/guides/claude-code)
- [Cursor guide](https://www.slashskills.xyz/guides/cursor)
- [Compatibility matrix](https://www.slashskills.xyz/compatibility)

Claude Code can also install them as plugins. `slashskills` holds the skills tested in Claude Code. `slashskills-labs` holds the rest.

```text
/plugin marketplace add tushaarmehtaa/tushar-skills
/plugin install slashskills@slashskills
/plugin install slashskills-labs@slashskills
```

Plugin skills run with the plugin name as a prefix, such as `/slashskills:deploy-check`. Details in the [Claude Code plugin guide](docs/claude-plugin.md).

## Web search with Exa

Eight skills research the web, and they use [Exa](https://exa.ai) when it is connected: [`fact-check`](./fact-check/SKILL.md), [`who-to-sell-to`](./who-to-sell-to/SKILL.md), [`cold-outreach`](./cold-outreach/SKILL.md), [`fundraising`](./fundraising/SKILL.md), [`product-launch`](./product-launch/SKILL.md), [`decision-doc`](./decision-doc/SKILL.md), [`search-ready`](./search-ready/SKILL.md), [`ai-cost-audit`](./ai-cost-audit/SKILL.md).

Connect it once:

```bash
# Claude Code
claude mcp add --scope user --transport http exa https://mcp.exa.ai/mcp

# Codex
codex mcp add exa --url https://mcp.exa.ai/mcp
```

It is free to try without an API key. Codex opens an Exa sign-in page when you add it. Without Exa, the skills fall back to your agent's own web search. Cursor setup, API keys and what each skill searches for are in the [Exa setup guide](docs/web-search.md).

## Claude app

Only chat-capable skills expose Claude app upload instructions. Skills that need a repository, shell, or local browser show **local coding agent required** instead. Their ZIP files remain available for inspection, but uploading one does not provide execution equivalent to a local coding agent.

See the [Claude app guide](https://www.slashskills.xyz/guides/claude-app) for the supported upload path.

## Skill catalog

This table is generated from the same catalog and frontmatter used by the site. Do not edit the generated block by hand; run `npm run catalog:sync` after changing catalog metadata or a description.

<!-- BEGIN GENERATED SKILL CATALOG -->
| Skill | Category | What it does and when to use it |
| --- | --- | --- |
| [`agent-instructions`](./agent-instructions/SKILL.md) | workflow | Create or reconcile AGENTS.md, CLAUDE.md and Cursor rules so Claude Code, Codex and Cursor each load the right guidance. Use when agent instructions are missing, stale, duplicated or conflicting. |
| [`ai-cost-audit`](./ai-cost-audit/SKILL.md) | ai | Audit AI usage, billing, unit economics, routing, caching, batching, and optimization. Use when AI cost, margin, pricing, model choice, or savings must be measured or verified. |
| [`ai-product-development`](./ai-product-development/SKILL.md) | ai | Build or audit AI features that call tools, stream, or charge for usage. Covers tool-time authorization, reserve-then-settle billing and evals before model changes. Use when adding AI to an app. |
| [`analytics`](./analytics/SKILL.md) | analytics | Plan, implement, or audit analytics, error monitoring, health checks, dashboards, and reporting. Use when designing events, consent-aware tracking, incident visibility, or observability. |
| [`auth-implementation`](./auth-implementation/SKILL.md) | auth | Implement authentication, authorization, tenant isolation, sessions, and protected routes. Use when adding sign-in, identity sync, provider integration, account linking, roles, or access control. |
| [`changelog`](./changelog/SKILL.md) | workflow | Turn a verified git range into audience-appropriate changelog copy and optional visual assets. Use when preparing weekly updates, release summaries, or social changelog cards. |
| [`cold-outreach`](./cold-outreach/SKILL.md) | marketing | Research, write, audit, and improve cold messages, introductions, replies, and sequences. Use when contacting prospects, investors, partners, candidates, or other professional recipients. |
| [`credit-metering`](./credit-metering/SKILL.md) | monetization | Implement or audit usage credits with atomic reservations, spending, grants, purchases, expiration, refunds, limits, UI state, and an immutable ledger. Use when an app meters consumable usage. |
| [`decision-doc`](./decision-doc/SKILL.md) | planning | Facilitate, research, write, or audit decision records with options, evidence, tradeoffs, ownership, and review triggers. Use when a person or team must choose or document an approach. |
| [`demo-video`](./demo-video/SKILL.md) | workflow | Plan, script, build, and verify Remotion product demos, walkthroughs, launch clips, and explainers. Use when a product or technical claim needs a storyboard or rendered video. |
| [`deploy-check`](./deploy-check/SKILL.md) | devops | Run a production preflight across release scope, tests, builds, secrets, migrations, dependencies, configuration, observability, and rollback. Use when deploying, pushing, or approving a release. |
| [`email-with-resend`](./email-with-resend/SKILL.md) | infrastructure | Implement or audit Resend email with templates, queues, preferences, contacts, topics, broadcasts, webhooks, and delivery safety. Use when an app needs consent-aware email or Resend repair. |
| [`fact-check`](./fact-check/SKILL.md) | workflow | Audit a post, deck, page, script or caption claim by claim against primary sources or a transcript, then cut or relabel what fails. Use when a draft with facts is about to ship. |
| [`fundraising`](./fundraising/SKILL.md) | planning | Assess venture fit, pitches, investors, round plans, meetings, and diligence. Use when founders are deciding whether to raise, preparing a raise, or improving an active fundraising process. |
| [`humanize`](./humanize/SKILL.md) | workflow | Edit or audit prose for generic AI patterns while preserving voice, meaning, uncertainty, and format. Use when writing sounds synthetic, repetitive, over-polished, or unlike its author. |
| [`image-editing`](./image-editing/SKILL.md) | design | Edit supplied images while preserving product identity, exact copy, composition, and previously approved changes. Use when a supplied image needs reference-based edits or successive revisions. |
| [`landing-page`](./landing-page/SKILL.md) | marketing | Write, build, repair or audit landing, pricing, campaign and waitlist pages from evidence-backed positioning, claims and proof. Use when page copy, positioning or conversion needs work. |
| [`mobile-first`](./mobile-first/SKILL.md) | design | Audit and repair responsive interfaces from measured narrow-screen evidence without changing product intent. Use when a page clips, overflows, stacks poorly, or fails on touch. |
| [`payments-with-dodo`](./payments-with-dodo/SKILL.md) | payments | Implement or repair Dodo Payments checkout, subscriptions, webhooks, entitlements, billing UI, refunds, and verification. Use when adding Dodo billing or auditing its full lifecycle. |
| [`performance-diagnosis`](./performance-diagnosis/SKILL.md) | devops | Diagnose web-app performance across build, server, browser, database, and network paths. Use when investigating slowness, resource spikes, reload loops, regressions, bloat, or poor Web Vitals. |
| [`product-experiments`](./product-experiments/SKILL.md) | analytics | Design, implement, validate, analyze, and conclude experiments or safe rollouts. Use when testing product behavior with flags, exposure tracking, metrics, staged releases, or A/B tests. |
| [`product-launch`](./product-launch/SKILL.md) | marketing | Plan, implement, audit, or review launches with positioning, assets, distribution, conversion, measurement, waitlists, and follow-up. Use when preparing or learning from a product launch. |
| [`product-spec`](./product-spec/SKILL.md) | planning | Create or audit product briefs and buildable specs covering scope, flows, data, permissions, rollout, and acceptance. Use when planning a new product or a change before implementation. |
| [`rate-limit`](./rate-limit/SKILL.md) | devops | Implement or audit Upstash Redis rate limits with trusted user, tenant, API-key, or IP identifiers, 429 headers, and outage behavior. Use when protecting Next.js routes from abuse or cost. |
| [`readme`](./readme/SKILL.md) | workflow | Audit, write, and verify README files for adoption, operation, contribution, or internal orientation. Use when repository documentation is missing, inaccurate, or hard to follow. |
| [`remove-ai-slop`](./remove-ai-slop/SKILL.md) | workflow | Audit and remove AI-like design and copy defaults using rendered evidence and confidence scoring. Use when reviewing an interface for generic or repetitive patterns. |
| [`search-ready`](./search-ready/SKILL.md) | seo | Audit, implement, or verify technical SEO, indexation, content, schema, and AI search visibility and controls. Use when preparing or maintaining a live site for search and answer engines. |
| [`skill-creator`](./skill-creator/SKILL.md) | meta | Create, improve, merge, and validate portable Agent Skill packages with adaptive workflows and behavioral evals. Use when authoring or reconstructing SKILL.md packages. |
| [`social-sharing`](./social-sharing/SKILL.md) | marketing | Audit, implement, and verify canonical URLs, social metadata, preview images, and share links. Use when shared routes are missing, stale, generic, private, or incorrect. |
| [`supabase`](./supabase/SKILL.md) | devops | Set up, extend or audit Supabase schema, grants, RLS, migrations, API keys, SSR sessions, typed clients and external auth. Use when integrating Supabase or repairing data access and tenant isolation. |
| [`taste-evals`](./taste-evals/SKILL.md) | ai | Prove a prompt, model or pipeline change makes subjective output better with a held-out set, blind compare and a judge calibrated on real hits and flops. Use when taste decides quality. |
| [`ui-copy`](./ui-copy/SKILL.md) | workflow | Audit, write, and implement interface language across actions, forms, states, errors, progress, and notifications. Use when product copy must match system behavior and voice. |
| [`user-insights`](./user-insights/SKILL.md) | analytics | Analyze behavioral segments, retention, activation, funnels, adoption, churn, and monetization. Use when product, event, billing, or qualitative data must inform a product decision. |
| [`who-to-sell-to`](./who-to-sell-to/SKILL.md) | marketing | Find your ideal customer profile from real paid and lost deals, with a report of triggers, disqualifiers and a 90-day plan. Use when deciding who to sell to, or why deals stall or don't renew. |
<!-- END GENERATED SKILL CATALOG -->

## Contributing

Contributions should preserve the portable Agent Skills package contract. Start with [CONTRIBUTING.md](./CONTRIBUTING.md), then run:

```bash
npm run catalog:sync
npm run check
npm --prefix site test --if-present
npm --prefix site run build
```

Validation covers standard frontmatter, naming, licensing, description portability, line limits, safe relative links and heading fragments, bundled-reference structure and reachability, behavioral eval coverage, catalog coverage, generated ZIP contents, and this README catalog.

## V1 scope

V1 supports local Agent Skills in Codex, Claude Code, and Cursor, plus a capability-gated Claude app path for chat workflows. Copilot, Gemini, and OpenAI plugin packaging are outside v1.

## License

[MIT](./LICENSE) © 2026 Tushar Mehta.
