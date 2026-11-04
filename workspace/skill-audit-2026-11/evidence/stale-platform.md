# Stale-claim audit: platform skills

Audited 4 Nov 2026 in worktree `skill-audit-807de4`. Read-only. Every source below was checked on 4 Nov 2026 unless a source date is given.

Status key: CURRENT (right today), STALE (wrong today), AGING (true but superseded, incomplete in a way that bites, or about to expire), UNVERIFIABLE.

## Cross-cutting findings

- **QUALITY.md "date and cite" is violated across the set.** Zero claims carry a date in any of the 10 skills. Only `mobile-first` cites URLs (9). The rest say "current" as a stand-in for a date: auth-implementation 11 times, payments-with-dodo 12, analytics 7, email-with-resend 6. "Current" with no date can't be checked, and it is what let the Sentry v11 and Supabase grant changes slip through.
- **The mitigation mostly works.** Most reference files open with "verify against installed version and current primary docs". That is why most code shapes are still right three months later. The failures are omissions. A platform changed a default, and the skill never said to check that default.
- **Fixes have to land twice.** Each skill is byte-identical to its plugin copy (`plugins-labs/skills/<name>` for 8 of them, `plugin/skills/` for rate-limit and deploy-check). Last content commit for the whole set: 10 Oct 2026 (deploy-check secrets fix).
- **Versions on npm, 4 Nov 2026** (registry.npmjs.org): next 16.4.5; @clerk/nextjs 7.9.24; @clerk/backend 3.26.6; @supabase/ssr 0.12.7; @supabase/supabase-js 2.119.0; resend 6.37.0; dodopayments 2.61.1; @upstash/ratelimit 2.2.0; posthog-js 1.445.4; posthog-node 5.61.2; @sentry/nextjs 11.10.0 (11.0.0 published 23 Sep 2026); next-auth latest 4.24.15, beta 5.0.0-beta.32; better-auth 1.7.16; lighthouse 13.6.0.

---

## 1. auth-implementation

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "use `proxy.ts` for Next.js 16+ and `middleware.ts` for Next.js 15 and earlier" | references/clerk.md:3, nextauth.md:53 | CURRENT | Next 16.0.0 deprecated middleware and renamed it to proxy. Proxy defaults to the Node runtime. Latest is 16.4.5. | https://nextjs.org/docs/app/api-reference/file-conventions/proxy (lastUpdated 2026-09-04) |
| "Current Clerk guidance deprecates using `createRouteMatcher()` as the primary protection boundary" | clerk.md:15 | CURRENT, undated | Clerk now deprecates `createRouteMatcher()` outright. It logs a runtime deprecation warning. Clerk says to protect "as close to the resource as possible". | https://clerk.com/docs/reference/nextjs/clerk-middleware |
| Matcher array with only the static-file regex and `/(api\|trpc)(.*)` | clerk.md:24-27 | AGING | Clerk's current default matcher also includes `/__clerk/(.*)`, which the docs say to always run for. A hardcoded copy of a vendor regex is volatile. | same Clerk page |
| `import { verifyWebhook } from '@clerk/backend/webhooks'` | clerk.md:49 | CURRENT (minor) | The `./webhooks` export exists in @clerk/backend 3.26.6. Clerk's Next.js docs use `@clerk/nextjs/webhooks`, which avoids adding @clerk/backend as a direct dependency. | npm @clerk/backend and @clerk/nextjs package exports; https://clerk.com/docs/guides/development/webhooks/syncing |
| Lifecycle events `user.created`, `user.updated`, `user.deleted` | clerk.md:46 | AGING | The Clerk sync guide also lists `user.merged`. It frames webhooks as "suitable for some applications" and says to prefer session-token claims when they are enough. | Clerk syncing page above |
| `CLERK_WEBHOOK_SIGNING_SECRET` | clerk.md:87 | CURRENT | Same name in the docs. | Clerk syncing page |
| Native Clerk–Supabase third-party auth replaces the "deprecated Supabase JWT template". Token passed via `accessToken`. | clerk.md:70-77 | CURRENT, incomplete | The JWT template was deprecated on 1 Apr 2025. The skill leaves out a requirement: Clerk session tokens must carry a `role` claim (`authenticated`) before the integration is added. That means configuring the Clerk instance for Supabase compatibility first. Without it, RLS to `authenticated` silently fails. | https://supabase.com/docs/guides/auth/third-party/clerk |
| "current Auth.js v5-style Next.js setup" | nextauth.md:3 | STALE framing | v5 has never shipped stable. npm `latest` is 4.24.15 and v5 is `5.0.0-beta.32`, so a plain `npm i next-auth` installs v4 while the skill's code is v5. Auth.js has been maintained by the Better Auth team since 22 Sep 2025 and only gets security patches. Better Auth is "strongly recommended" for new projects. The skill has no Better Auth path. Step 5 routes Firebase/Auth0/custom to primary docs but never mentions Better Auth. | https://better-auth.com/blog/authjs-joins-better-auth (22 Sep 2025); npm registry next-auth dist-tags |
| `AUTH_SECRET` / `AUTH_*`, legacy `NEXTAUTH_*` | nextauth.md:68 | CURRENT | Matches v5 beta conventions. | Auth.js docs, via npm beta tag |
| Profile trigger: `security definer set search_path = ''`, `after insert or update on auth.users` | supabase-auth.md:13-41 | CURRENT | Matches Supabase guidance. The trigger is named `on_auth_user_created` but fires on update too. That is cosmetic. | https://supabase.com/docs/guides/auth/server-side/creating-a-client |
| "@supabase/ssr ... `getAll`/`setAll` ... refresh proxy/middleware" | supabase-auth.md:48 | CURRENT, incomplete | Still correct for @supabase/ssr 0.12.7. Supabase now says to use `getClaims()` to protect pages and data, verified locally against asymmetric JWT signing keys. The skill names no session-read call at all, so an agent can fall back to `getSession()`. | Supabase creating-a-client page; https://supabase.com/docs/guides/auth/signing-keys |
| "preserving supported legacy anon/service environment names until an intentional key migration" | supabase-auth.md:50 | AGING (expiring) | Supabase is "deprecating the anon and service_role keys by the end of 2026". The changelog lists deletion as "Late 2026, TBC". Projects restored after 1 Nov 2025 already lack legacy keys. Preserving them is now a short-lived stance. The skill should say to migrate. | https://supabase.com/docs/guides/api/api-keys ; https://supabase.com/changelog/29260-upcoming-changes-to-supabase-api-keys |
| RLS: "do not create redundant service-role policies when the credential already bypasses RLS" | SKILL.md:23 | CURRENT | Secret keys map to `service_role`, which has BYPASSRLS. | Supabase API keys page |
| Data API access needs "RLS and grants" | SKILL.md:23 | AGING | Grants are now required for reachability, not only for restriction. See the supabase section. | Supabase changelog 45329 |

**Quality note.** Above generic. It has a real access matrix, keeps authentication separate from authorization, refuses email-based account linking without proof, and covers out-of-order and replayed sync. A frontier model rarely produces those negative tests unprompted. Weak spots: it presents Auth.js as a peer default when it is maintenance-only, it has no Better Auth reference, and every "current" is undated. **Overlap:** it duplicates `supabase` in three places: step 7 RLS/grants, the clerk.md Clerk–Supabase block, and supabase-auth.md's @supabase/ssr guidance. A fix in one skill will drift from the other.

---

## 2. supabase

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "Secure every exposed object with both Postgres grants and RLS" | SKILL.md:17 | AGING (consequential omission) | Since 30 Oct 2026, every project enforces this rule: new tables in `public` are not reachable through the Data API or GraphQL without explicit `GRANT`s to `anon`, `authenticated` and `service_role`. Without them PostgREST returns 42501 "permission denied". New projects have defaulted to this since 30 May 2026. The skill treats grants as a lock-down step. Today they are an opt-in step that belongs in the same migration as `create table`. | https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically |
| `supabase migration new`, reviewed `db diff`, `db push --dry-run` | SKILL.md:16 | CURRENT | All exist. `db diff` defaults to the pg-delta engine on new `supabase init` projects. migra can miss publications, storage buckets and `security_invoker` views. | https://supabase.com/docs/reference/cli/supabase-db-push |
| "`migration up` is not a substitute for remote deployment" | SKILL.md:16 | AGING (imprecise) | `supabase migration up --linked` / `--db-url` applies pending migrations to a remote database. The underlying advice (gate remote deploys behind dry-run and explicit scope) still holds. | Supabase CLI reference above |
| Third-party auth: "configure the native integration, pass the provider token" | SKILL.md:20 | CURRENT, incomplete | The Clerk `role` claim requirement is missing (see auth-implementation). | Supabase Clerk third-party page |
| "@supabase/ssr ... `getAll`/`setAll` ... await async framework cookie APIs ... proxy/middleware refresh" | SKILL.md:22 | CURRENT | Docs: the file is `proxy.ts` on Next 16. On 15 and earlier, a `proxy.ts` "is never called, so sessions never refresh". `getClaims()` is not mentioned. | Supabase creating-a-client page |
| `auth.uid()` / `auth.jwt()` | SKILL.md:19 | CURRENT | Still valid. | Supabase changelog 45329 example uses `auth.uid()` |
| Secret/service credentials stay server-only | SKILL.md:21 | CURRENT | The skill never names `sb_publishable_` / `sb_secret_` or the late-2026 legacy-key removal. JWT signing keys (ES256 recommended, legacy HS256 secret "no longer recommended") are absent. | Supabase API keys and signing-keys pages |

**Quality note.** Short (31 lines) and dense. Its good judgment: don't mechanically add `user_id` plus four CRUD policies, test ownership-change attempts, review `security definer` and views separately. It has no references and no SQL, so its value depends on the agent already knowing current Supabase. That is how the 30 Oct grant flip and the key/JWT migration got missed. **Overlap:** heavy with auth-implementation (see above). One of the two should own Supabase RLS, grants and SSR, and the other should link to it.

---

## 3. payments-with-dodo

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| Package `dodopayments`, Checkout Sessions API | pricing-and-checkout.md:3 | CURRENT | dodopayments 2.61.1 (3 Nov 2026). `client.checkoutSessions.create`. | https://docs.dodopayments.com/developer-resources/checkout-session ; npm tarball `client.d.ts` |
| Constructor `bearerToken`, `environment: ... as 'test_mode' \| 'live_mode'`, `webhookKey` | pricing-and-checkout.md:37-41 | CURRENT, with a hazard | All three options exist. `webhookKey` defaults to `DODO_PAYMENTS_WEBHOOK_KEY`. **`environment` defaults to `live_mode`**, so if `DODO_PAYMENTS_ENVIRONMENT` is unset the cast yields `undefined` and the client talks to live. The skill should validate the env value or fail closed. | dodopayments 2.61.1 `client.d.ts` lines 55-163 |
| `checkoutSessions.create({product_cart, customer, metadata, return_url})` → `session.checkout_url` | pricing-and-checkout.md:61-72 | CURRENT | Matches. `checkout_url` can be `null` when `payment_method_id` is supplied. | Dodo checkout-session docs |
| `dodo.customers.customerPortal.create(customerId, { return_url })` → `session.link` | pricing-and-checkout.md:89-92 | CURRENT | Signature is `create(customerID, params?)`. Params are `send_email` and `return_url`. Response field is `link`. | https://docs.dodopayments.com/api-reference/customers/create-customer-portal-session.md |
| `dodo.webhooks.unwrap(payload, { headers: {webhook-id, webhook-signature, webhook-timestamp} })` | webhooks.md:3, 31-37 | CURRENT | `unwrap(body, {headers, key?})` is synchronous. `unsafeUnwrap` is for tests. Dodo follows Standard Webhooks and rejects timestamps more than 5 minutes off. | https://docs.dodopayments.com/developer-resources/webhooks ; SDK `webhooks.d.ts:83` |
| "Dodo ... retries failed deliveries" | webhooks.md:18 | CURRENT | Up to 8 attempts over about 27 h (immediate, 5 s, 5 min, 30 min, 2 h, 5 h, 10 h, 10 h). 30 s timeout per attempt. | Dodo webhooks page |
| Event list "subscription active/updated/on-hold/renewed/plan-changed/cancelled/failed/expired" | webhooks.md:96 | AGING | The catalog also has `subscription.past_due`, `subscription.paused`, `subscription.unpaused` and `subscription.update_payment_method`. `past_due` and `paused` are also `SubscriptionStatus` values. The skill's `BillingState` (implementation-guide.md:38) has no `past_due` or `paused`, so a past-due subscriber can't be represented. | https://docs.dodopayments.com/developer-resources/webhooks/intents/webhook-events-guide ; https://docs.dodopayments.com/api-reference/subscriptions/get-subscriptions.md |
| Dispute "opened/won/lost and other" | webhooks.md:98 | CURRENT | Full set: opened, challenged, accepted, cancelled, expired, won, lost. | events guide |
| "dunning/recovery, entitlement-grant, and credit events where used" | webhooks.md:99 | CURRENT | `dunning.started` / `dunning.recovered`; `entitlement_grant.created/delivered/failed/revoked`; nine `credit.*` events. | events guide |
| `cancel_at_next_billing_date` | webhooks.md:101 | CURRENT | A required boolean on SubscriptionResponse, along with `next_billing_date`, `previous_billing_date` and `expires_at`. | get-subscriptions reference |
| One-time `credits100` product with app-side credit amounts | pricing-and-checkout.md:24-28, webhooks.md:103 | AGING | Dodo now ships native credit entitlements (SDK `resources/credit-entitlements`, `credit.*` events, rollover and overage). The skill doesn't mention them, so an agent builds a parallel ledger. | SDK 2.61.1 resources listing; events guide |
| "current Dodo CLI webhook listener"; offline triggered payloads unsigned | webhooks.md:117 | CURRENT | `dodo wh trigger` sends unsigned mocks. It doesn't send `subscription.past_due` or `subscription.unpaused`. | Dodo webhooks page |
| MoR fees | none | n/a | Not stated. Good: nothing to go stale. | n/a |

**Quality note.** One of the strongest in the set. It has a durable webhook inbox with a unique (provider, event_id) key, transactional claim-update-mark, ordering by provider timestamps, reconciliation against the API, payload minimization and retention, and the rule "return URL is not payment proof". A frontier model often skips the transactional inbox and the non-2xx-on-transient-failure rule. Shortfalls: no dates, an incomplete status model, and the live-mode default hazard. **Overlap:** implementation-guide.md "Experiment safely" (line 70-72) duplicates product-experiments in miniature. It should point there instead.

---

## 4. email-with-resend

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "audiences, campaigns" / "use contacts/audiences" | SKILL.md:3, SKILL.md:19 | AGING | Resend moved from the Audience model to a global **Contacts** model. **Segments** do targeting and **Topics** hold per-category opt-outs, which show on the unsubscribe page. Resend links an Audience-to-Contacts migration guide. guide.md:82 says "Broadcasts/Contacts", which is fine, but the entry point still says audiences. | https://resend.com/docs/dashboard/audiences/introduction |
| "Model preferences by purpose/topic, with a global marketing opt-out" | guide.md:119 | AGING | Correct design, but it ignores Resend Topics, which already provide recipient-controlled per-topic unsubscribe for Broadcasts. The agent may build a duplicate system. | same |
| `{ data, error }` return plus throws; `replyTo` | guide.md:18 | CURRENT | resend 6.37.0. | npm resend; Resend docs |
| `emails.send(payload, { idempotencyKey })`, "Resend's idempotency retention window" | guide.md:37-47, :65 | CURRENT | Keys are at most 256 chars and expire after 24 h. The skill wisely doesn't hardcode the window. | https://resend.com/docs/api-reference/emails/send-batch-emails |
| "Batch API can send up to the current documented limit per request" | guide.md:86 | CURRENT (hedged) | 100 per call. `attachments` not supported in batch. | batch docs above |
| "Current Resend guidance recommends Broadcasts for marketing" | guide.md:86 | CURRENT | Broadcasts target Segments. | Resend audiences intro |
| `resend.webhooks.verify({ payload, headers: {id, timestamp, signature}, webhookSecret })` from `svix-*` headers | guide.md:90-112 | CURRENT | Exact match. It throws on invalid input and returns the parsed payload. | https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests |
| "SPF and DKIM are required for domain verification; add DMARC according to the domain's delivery policy" | guide.md:67 | AGING | DMARC is not optional for bulk senders. Gmail and Yahoo (since 1 Feb 2024) and Outlook.com (since 5 May 2025, above 5,000 per day) require SPF, DKIM and a published DMARC record (at least p=none) with alignment. Gmail also requires one-click unsubscribe (RFC 8058) and a spam rate below 0.30%. The skill lists none of these. | https://support.google.com/a/answer/81126 ; https://techcommunity.microsoft.com/blog/outlook/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730 (2 Apr 2025) |
| "standards-compliant `List-Unsubscribe` and one-click behavior where applicable" | guide.md:121 | CURRENT, vague | Should name `List-Unsubscribe-Post: List-Unsubscribe=One-Click` and say Gmail requires it for marketing and subscribed mail. | Google sender guidelines |
| React Email | guide.md:63 | CURRENT | @react-email/components 1.0.12. Resend also has hosted templates (`template` field). | npm; batch docs |

**Quality note.** Solid judgment. Message classification, outbox in the same transaction, security mail exempt from marketing opt-out, opaque preference tokens, and "a bounce is not a marketing preference". Most models don't produce the outbox and classification unprompted. The gap is current platform vocabulary (Segments, Topics) and hard sender requirements, which matter more than code shape here.

---

## 5. rate-limit

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "Configure explicit Upstash timeout"; choose outage behavior per endpoint | SKILL.md:17-19 | CURRENT, incomplete | The default timeout is 5 s and **on timeout the request is allowed** (fail open), reported in `reason`. The skill should say the default fails open, since that is what makes the per-endpoint fail-closed choice necessary. | https://upstash.com/docs/redis/sdks/ratelimit-ts/features |
| "consume tokens based on server-calculated ... cost" | SKILL.md:21 | CURRENT | `limit(id, { rate: n })`. Default rate is 1. | same |
| "Preserve async work such as analytics ... `waitUntil` when the SDK exposes a pending promise" | SKILL.md:22 | CURRENT | The `pending` promise is needed for analytics and MultiRegion on edge/serverless. Next.js also offers `after()` and Proxy `event.waitUntil`. | Upstash features; Next proxy docs |
| Not mentioned: `ephemeralCache` | n/a | AGING (omission) | On by default. Blocked identifiers are denied in memory until reset (`reason: cacheBlock`). This affects deterministic tests (SKILL.md:26) and must be created outside the handler. | Upstash features |
| Not mentioned: `dynamicLimits` | n/a | AGING (omission) | Opt-in runtime limit changes (`setDynamicLimit`) for fixedWindow, slidingWindow and tokenBucket. Relevant to "user tier" policy rows. | Upstash features |
| Trusted IP source; never trust raw `x-forwarded-for` | SKILL.md:15 | CURRENT | Platform guidance unchanged. On Vercel use `ipAddress()` from `@vercel/functions`. | general; @upstash/ratelimit 2.2.0 (23 Sep 2026) |

**Quality note.** Good specialist judgment: a policy table per route class, outage behavior by endpoint risk, no misleading zero headers on fail-open, and no double-limiting with middleware plus per-route limits. No code means little can rot. QUALITY.md shortfall: it never names the algorithms (`slidingWindow`, `fixedWindow`, `tokenBucket`) or the defaults that drive the outage decision.

---

## 6. deploy-check

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| Vendor facts | none | n/a | Contains no versions, limits, or platform rules. "known deployment-platform constraints" (line 17) is a pointer, not a claim. | n/a |
| Secret redaction rules (10 Oct fix) | SKILL.md:16 | CURRENT | Process rule, not volatile. Supabase `sb_secret_` and Dodo `whsec_` prefixes could be named as examples, but that isn't required. | n/a |

**Quality note.** The most generic skill in the set. The process is sound: READY / BLOCKED / NEEDS CONFIRMATION, expand-contract migrations, and "a rollback does not undo sent messages". A frontier model asked for a deploy preflight produces most of this. Its value is restraint (don't push, don't print secrets) more than domain depth. **Overlap:** migration review repeats supabase step 4. Monitoring checks touch analytics. Neither overlap is harmful.

---

## 7. analytics

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "Before enabling replay or request data capture: mask ... scrub ... set user identity only when allowed" | references/sentry.md:21-27 | **STALE** | @sentry/nextjs 11.0.0 (23 Sep 2026) **removed `sendDefaultPii`** in favor of `dataCollection`. When unset, it **collects everything by default**: user identity, cookies, HTTP headers and bodies, query params, GenAI content, DB query data and local variables. Only keys on a built-in sensitive list are scrubbed. The skill treats request data capture as something you enable. On v11 you must restrict it. Logs are also on by default from 10.71.0. | https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/ ; https://github.com/getsentry/sentry-javascript/releases/tag/11.0.0 ; npm @sentry/nextjs time[11.0.0]=2026-09-23 |
| "wizard may generate instrumentation files, client initialization, `global-error`, and `withSentryConfig`" | sentry.md:15 | CURRENT (hedged) | Files: `instrumentation-client.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`, `instrumentation.ts` with `onRequestError`, `app/global-error.tsx`. In v11, **`withSentryConfig` moved to `@sentry/nextjs/config`**, and span streaming is on by default. | Sentry manual-setup page; v11 release notes |
| `Sentry.withScope` / `scope.setExtras` | sentry.md:43-47 | UNVERIFIABLE (likely current) | The v11 notes list `scope.clear()` among removals, not `withScope` or `setExtras`. The full MIGRATION.md was not read. | v11 release notes |
| "Choose trace/replay sampling ... rather than hard-coding 10%" | sentry.md:21 | CURRENT | Judgment, not a vendor fact. | n/a |
| PostHog init via `'use client'` Provider with `person_profiles: 'identified_only'` | references/posthog.md:22-38 | AGING | PostHog's Next.js docs now recommend `instrumentation-client.ts` for App and Pages Router with `defaults: '2026-08-30'`. The Provider pattern isn't mentioned. The skill's hedge ("do not add manual page-view capture until checking ... defaults") is right, but the template it shows is the old shape. | https://posthog.com/docs/libraries/next-js |
| "Do not force `flushAt: 1` without measuring latency/cost. Serverless ... may require explicit shutdown/flush" | posthog.md:74 | AGING (contradicts vendor) | PostHog's Next.js guide sets `flushAt: 1, flushInterval: 0` because "server-side functions in Next.js can be short-lived" and says to "always call `await client.shutdown()`". Following the skill on Vercel risks silently dropped server events. posthog-node 5.61.2 also has `captureImmediate`. | PostHog Next.js docs |
| Health endpoints (liveness/readiness, 503, `no-store`) | references/health-endpoint.md | CURRENT | Pattern-level, nothing volatile. | n/a |
| Consent rules | SKILL.md:27 | CURRENT (hedged) | "honor applicable consent/opt-out rules" names no jurisdiction or rule, so nothing to rot. It also gives no guidance. | n/a |

**Quality note.** The metric-contract discipline (unit, population, denominator, cohort anchor, maturity, censoring, timezone, owner, decision threshold) and the live/ready split are real specialist content most models skip. The provider references are where it rots. Sentry's v11 default flip makes the privacy section wrong in the riskiest direction. **Overlap:** analytics/references/posthog.md and product-experiments/references/posthog.md are two PostHog adapters with different scopes. Product-experiments even says "read ... if present", which suggests it was written not knowing the other exists. They should share one adapter. Web Vitals and field data also appear in performance-diagnosis.

---

## 8. performance-diagnosis

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "`React.cache` deduplicates within a request; it is not a cross-request cache" | SKILL.md:23 | CURRENT | Correct. Next docs add that `React.cache` is isolated inside `use cache` scopes. | https://nextjs.org/docs/app/api-reference/directives/use-cache (lastUpdated 2026-09-29) |
| "detect the major version and caching model before recommending ... `use cache` ..." | SKILL.md:23 | CURRENT | `use cache` has been stable since 16.0.0 behind `cacheComponents: true`. With the default in-memory handler, entries don't persist across serverless instances. `use cache: remote` / `private` exist. Worth stating, because "add use cache" on Vercel often does nothing at runtime. | same |
| "Configure `turbopack.root` only when the project truly resolves linked files outside the detected root" | SKILL.md:23 | CURRENT | `turbopack.root` is documented. Root is auto-detected from lockfiles. 16.4.0 added `experimental.turbopackAdditionalRoots` for linked packages, which is now the better fix for `npm link` cases. | https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack (lastUpdated 2026-09-24) |
| "Core Web Vitals" (no thresholds) | SKILL.md:19, :28 | CURRENT | No numbers hardcoded. Today: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at p75. web.dev page last updated 31 Oct 2024. Lighthouse 13.6.0 not referenced. | https://web.dev/articles/vitals |

**Quality note.** Real judgment: attribute system-level resource symptoms before profiling, the thermal-safety stop, "a large package is evidence, not proof", and one change at a time with revert. Nothing stale, because it encodes method rather than facts.

---

## 9. mobile-first

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| WCAG 2.2 Reflow 320 CSS px; Target Size Min 24×24 (AA); Enhanced 44×44 (AAA); Contrast 4.5:1 / 3:1; Focus Not Obscured | references/standards.md:7-11 | CURRENT | All 5 W3C URLs return 200. WCAG 2.2 is still the Recommendation. | URLs in file, HTTP 200 on 4 Nov 2026 |
| 400% zoom at 1280 px for reflow | SKILL.md:70 | CURRENT | Matches the WCAG Reflow understanding doc. | W3C reflow page |
| `svh` / `dvh` / ordinary flow by intent; safe-area insets | SKILL.md:60, patterns.md:33-38 | CURRENT | Not hardcoded to a browser version. | MDN link resolves (200) |
| MDN prefers-reduced-motion URL | standards.md:16 | CURRENT (redirects) | Now at `/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion`. The old URL redirects. | HTTP check 4 Nov 2026 |
| NN/g iPad report, GOV.UK principles | standards.md:20-21 | CURRENT | Both 200. Already labeled "historical". | HTTP check |

**Quality note.** Best QUALITY.md compliance in the set: cited standards, AA failures kept apart from ergonomic targets, contained versus document overflow, "page height is not a target". Not generic. Missing access dates on citations. **Overlap:** none with this set.

---

## 10. product-experiments

| Claim | File:line | Status | Current truth | Source + date |
|---|---|---|---|---|
| "Verify ... whether its experiment product captures exposure automatically ... Do not double-capture" | references/posthog.md:32 | CURRENT (hedged) | PostHog sends `$feature_flag_called` automatically on `getFeatureFlag()` or a server `evaluateFlags` read, and counts one exposure per user per variant. Web SDK dedup persists across sessions unless `advanced_feature_flags_dedup_per_session` is set. Custom exposure events need `$feature/<flag-key>`. Users seeing multiple variants are excluded by default. | https://posthog.com/docs/experiments/exposures |
| "Do not substitute flag evaluation for exposure" | SKILL.md:45 | CURRENT, conflicts with provider default | Methodologically right. In PostHog, though, evaluation is the exposure event by default, so the skill should say to evaluate at the point of treatment or switch to a custom exposure event. | same |
| Vendor-neutral design, SRM, peeking, MDE | SKILL.md | CURRENT | Statistical method, not volatile. | n/a |

**Quality note.** Strong. Exposure versus evaluation, SRM, pre-registered decision rules, and "a flag without exposure data is release control" are things models routinely get wrong. Little can rot. **Overlap:** the PostHog adapter duplicates analytics (see above). Payments' pricing-experiment section is a weaker copy of this skill.

---

## Ranking: most wrong today

| Rank | Skill | Why | Fix effort |
|---|---|---|---|
| 1 | analytics | Sentry v11 (23 Sep 2026) now collects identity, cookies, bodies and query params by default, and the skill frames capture as opt-in. The PostHog init template and flush advice contradict current vendor docs. | S |
| 2 | auth-implementation | Presents Auth.js v5 as "current" though it is beta-only and in maintenance mode under Better Auth. No Better Auth path. Missing getClaims, the Clerk `role` claim and the `/__clerk` matcher. | M |
| 3 | supabase | Doesn't say that since 30 Oct 2026 new tables need explicit GRANTs or return 42501. Silent on sb_ keys, legacy-key removal in late 2026 and JWT signing keys. `migration up` claim is imprecise. | S |
| 4 | email-with-resend | Still says "audiences" (now Contacts/Segments/Topics). Treats DMARC as optional though Gmail, Yahoo and Outlook require it for bulk senders. | S |
| 5 | payments-with-dodo | Subscription states lack `past_due` and `paused`. Native credit entitlements ignored. Unset env silently defaults to `live_mode`. | S |
| 6 | rate-limit | Correct, but omits the fail-open default timeout, `ephemeralCache` and `dynamicLimits`. | S |
| 7 | product-experiments | Correct. Should encode PostHog's evaluation-as-exposure default and session dedup flag. | S |
| 8 | performance-diagnosis | Correct. Could note `use cache` doesn't persist across serverless instances and the new additional roots option. | S |
| 9 | mobile-first | Correct and cited. One redirected MDN link. | S |
| 10 | deploy-check | No volatile claims. | none |
