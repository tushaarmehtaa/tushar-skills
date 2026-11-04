# PostHog implementation

Read this reference before changing PostHog browser/server setup, identity, page views, or events. It is the one PostHog setup reference: the `product-experiments` skill defers here for setup and owns only experiment exposure and flag rollout.

For raw API shapes, use PostHog's official agent skill (`posthog-instrumentation` from posthog/posthog-for-claude) if installed, otherwise the docs listed under [Sources](#sources-checked-2026-11-04). Vendor facts here were checked on 2026-11-04. Re-check a source before acting on it if that date is more than about 90 days old or the installed `posthog-js`/`posthog-node` version differs materially from the ones named.

## Contents

- [Plan events and privacy](#plan-events-and-privacy)
- [Initialize](#initialize)
- [Identity](#identity)
- [Typed capture](#typed-capture)
- [Server capture](#server-capture)
- [Verification](#verification)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Plan events and privacy

Define stable event names and required properties before installation. Avoid credentials, payment data, message/content bodies, raw prompts, unrestricted URLs/query strings, and unnecessary personal data. Email addresses are personal data; capture them only when justified by the product's privacy/consent policy. Configure opt-out/consent, retention, replay masking, and region before production.

## Initialize

PostHog's Next.js guide initializes the browser SDK in `instrumentation-client.ts` at the app root, for both App and Pages Router:

```typescript
// instrumentation-client.ts
import posthog from 'posthog-js';

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: '2026-08-30',
});
```

Rules this shape hides:

- `defaults` is a dated bundle of SDK behavior. Keep the date already in the project; changing it changes behavior, so review what the new date enables, including navigation page views, before adding manual page-view capture.
- Values passed to `init` here stay fixed for the session. Bootstrapped flags only work when evaluated before render, usually on the server with the same `distinct_id`.
- An existing `'use client'` Provider setup still works. Keep it unless migration is in scope, and never initialize twice. `@posthog/react` hooks work with the `instrumentation-client` singleton.
- Keep the project's existing env var name (older projects use `NEXT_PUBLIC_POSTHOG_KEY`). Set it in the host as well as `.env.local`.
- A Content-Security-Policy that does not allow `https://*.posthog.com` in `script-src` and `connect-src` drops every event silently. Check the CSP or set up a reverse proxy.
- `@posthog/next` was pre-release when checked. Do not adopt it unless asked.

The browser project token is designed for ingestion; do not confuse it with a personal API key. Keep personal keys and management API credentials server-only.

## Identity

Use the stable internal application user ID as `distinct_id`. Identify only after authoritative authentication, reset on logout, and test account switching and impersonation.

```typescript
posthog.identify(user.id, {
  // Include personal properties only when approved by the measurement/privacy plan.
  plan: user.plan,
});

posthog.reset();
```

Do not identify from untrusted query/body fields, and never with a shared literal such as `"anonymous"`. Define how anonymous pre-login activity merges and how deletion/opt-out requests are handled. To link server events to the browser person, pass the same distinct ID to the server (PostHog's `tracing_headers` option adds it to requests for listed hostnames).

## Typed capture

```typescript
type ProductEvent =
  | { event: 'project_created'; properties: { projectId: string } }
  | { event: 'generation_completed'; properties: { generationId: string; latencyMs: number } };

export function captureProductEvent(value: ProductEvent) {
  posthog.capture(value.event, value.properties);
}
```

Capture authoritative outcomes on the server when a browser event could be blocked, forged, or duplicated.

## Server capture

`posthog-node` queues and batches in the background. Vercel Functions and Lambda can freeze the runtime once the handler returns, which drops queued events with no error. Pick one delivery pattern per call site:

| Pattern | Use when | Delivery |
|---|---|---|
| Shared client created outside the handler | the runtime reuses instances | `await client.flush()` before returning, including on error paths |
| Disposable client per request (PostHog's Next.js guide) | short-lived functions, simple setup | construct with `flushAt: 1, flushInterval: 0`, then `await client.shutdown()` after the last call |
| `await client.captureImmediate({ distinctId, event, properties })` | one authoritative event that must be attempted before responding | waits for that event's delivery attempt |

`flushAt: 1` and `flushInterval: 0` alone start a flush but do not wait for it. Never call `shutdown()` on a shared client per request. Bound the wait to the request deadline and catch and log flush failures so telemetry cannot fail the request. Neither flush nor shutdown guarantees ingestion.

## Verification

- Confirm exactly one expected page-view event per navigation strategy and `defaults` date.
- Confirm typed custom events and property shapes.
- Test anonymous-to-authenticated merge, logout reset, and account switching.
- Confirm development/test traffic is separated or disabled.
- Inspect a real event for accidental personal/sensitive properties.
- For server capture, deploy or run in the target runtime and confirm the event arrives from a handler that returns immediately after capture. Verify duplicate-request behavior.

## Sources checked 2026-11-04

- PostHog Next.js guide (`instrumentation-client.ts`, `defaults: '2026-08-30'`, env names, CSP, `flushAt: 1, flushInterval: 0` with `await shutdown()`, `@posthog/next` pre-release): https://posthog.com/docs/libraries/next-js
- PostHog Node.js SDK (shared client `flush()`, disposable client `shutdown()`, `captureImmediate`, serverless freezing): https://posthog.com/docs/libraries/node
- npm registry: `posthog-js` 1.445.4, `posthog-node` 5.61.2.
