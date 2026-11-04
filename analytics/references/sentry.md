# Sentry implementation

Read this reference before changing Sentry initialization, data collection, source maps, boundaries, structured errors, logs, replay, or tracing. For raw setup API shapes, use Sentry's official agent skill (`sentry-sdk-setup` from getsentry/sentry-for-ai) if installed, otherwise the docs listed under [Sources](#sources-checked-2026-11-04). This file keeps the decisions those sources leave to you.

Vendor facts here were checked on 2026-11-04. Before acting on one, re-check its source if that date is more than about 90 days old or the installed major version differs from the one named.

## Contents

- [Detect the installed major](#detect-the-installed-major)
- [Install and configure](#install-and-configure)
- [Data collection](#data-collection)
- [Sampling, tracing, and logs](#sampling-tracing-and-logs)
- [Boundaries and logging](#boundaries-and-logging)
- [Source maps](#source-maps)
- [Verification](#verification)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Detect the installed major

Read the resolved `@sentry/nextjs` version from the lockfile, not the `package.json` range. The privacy default flips between majors:

| Installed | Unset privacy option means | Your job |
|---|---|---|
| 11.x (11.0.0 published 23 Sep 2026) | `dataCollection` unset collects everything: user identity, cookies, request and response headers and bodies, query params, GenAI inputs and outputs, DB query data, and local variables. `sendDefaultPii` no longer exists. | Restrict. Set `dataCollection` explicitly to the minimum the metric and debug plan needs. |
| 10.57 to 10.x | `sendDefaultPii` unset is restrictive. `dataCollection` exists but its defaults apply only when you set it. | Keep the opt-in reasoning. Set `dataCollection` explicitly now so the v11 upgrade cannot widen collection. |
| below 10.57 | `sendDefaultPii` unset is restrictive. | Keep the opt-in reasoning. Enable each category only when the plan needs it. |

An upgrade from 10 to 11 that only bumps the version silently turns on cookies, bodies, user identity, GenAI content, and DB query data. Treat it as a privacy change and review it as one. If the project set `sendDefaultPii: true`, remove it: the v11 default already matches it, which still means it needs restricting.

## Install and configure

The Next.js wizard may generate `instrumentation-client.ts`, `sentry.server.config.ts`, `sentry.edge.config.ts`, `instrumentation.ts` with `onRequestError`, `app/global-error.tsx`, and a `withSentryConfig` wrapper in the Next config. Run it only when dependency installation and generated changes are in scope, then inspect the diff. The wizard does not choose your data collection policy.

On v11:

- import `withSentryConfig` from `@sentry/nextjs/config`, not `@sentry/nextjs`; the build options deprecated in 10.30.0 are removed, most now live under `webpack`;
- Next.js 14 is the minimum;
- on Vercel, `environment` defaults to `VERCEL_TARGET_ENV` (`production`, `preview`) instead of `vercel-production`/`vercel-preview`; set it explicitly if alerts or dashboards use the old names.

Keep DSNs where the SDK expects them. Keep source-map auth tokens and organization/project management credentials server-side and out of the application bundle.

## Data collection

Start from the plan: which errors must be debuggable, and what context does that need? Collect that and nothing else. A safe v11 starting point for a product that handles personal data:

```typescript
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  dataCollection: {
    userInfo: false,             // set an internal ID yourself with Sentry.setUser({ id })
    cookies: false,
    httpHeaders: { allow: ['content-type', 'user-agent'] },
    httpBodies: [],
    urlQueryParams: { deny: ['email', 'phone', 'forwarded', '-ip', 'remote-', 'via', '-user'] },
    genAI: { inputs: false, outputs: false },
    databaseQueryData: false,
    graphQL: { document: true, variables: false },
    stackFrameVariables: false,
  },
});
```

Loosen a category only with a named debugging need, and record why in the output. Rules the defaults hide:

- The built-in denylist (`auth`, `token`, `secret`, `password`, `session`, `jwt` and similar) matches key names only. A credential in a field named `note` still ships. Bodies and local variables are where this bites.
- `Sentry.setUser()` data is always sent, whatever `userInfo` says. Send the internal user ID, not email or name.
- `requestDataIntegration({ include: { ... } })` overrides `dataCollection`: an explicit `true` there attaches the category even when `dataCollection` turns it off. Search for it before trusting the config.
- `mcp` (11.9.0+) falls back to `genAI` when unset. `queues` collects task arguments by default.
- `dataCollection` does not cover Session Replay. Configure replay masking and blocking separately.

Apply the same policy in client, server, and edge configs. A restrictive client config with a default server config still ships request bodies.

## Sampling, tracing, and logs

Choose trace and replay sampling from traffic, incident needs, and budget rather than hard-coding 10%. Error-triggered replay can still collect personal data; it is not automatically safe because normal session replay sampling is zero.

On v11, span streaming is the default (`traceLifecycle: 'stream'`). Transactions no longer exist, so `beforeSendTransaction` and `ignoreTransactions` do nothing, and scope tags and extras reach errors but not spans. Use `Sentry.setAttribute()` for anything that must be searchable on spans, and check alerts and dashboards built on transaction names. `traceLifecycle: 'static'` keeps the old model as a temporary bridge only.

Logs: from 10.71.0, logs are sent whenever code calls `Sentry.logger.*` or a logging integration such as `consoleLoggingIntegration()` is added. `enableLogs` is no longer needed and v11 removes it. A console integration ships every console line, so scrub with `beforeSendLog` or capture only deliberate `Sentry.logger` calls.

Tag environment and release consistently across client, server, and edge.

## Boundaries and logging

Use framework error files/boundaries for user recovery and capture unexpected exceptions once. Avoid duplicate capture in nested boundaries. Preserve a safe user-facing message and a retry/reset path.

```typescript
import * as Sentry from '@sentry/nextjs';

export function captureAppError(
  error: unknown,
  context: { action?: string; requestId?: string; metadata?: Record<string, unknown> } = {},
) {
  const normalized = error instanceof Error ? error : new Error(String(error));
  Sentry.withScope((scope) => {
    if (context.action) scope.setTag('action', context.action);
    if (context.requestId) scope.setTag('request_id', context.requestId);
    if (context.metadata) scope.setExtras(context.metadata);
    Sentry.captureException(normalized);
  });
}
```

Metadata must be allow-listed and scrubbed. Do not attach entire request bodies or user objects. On v11 these tags and extras land on the error event only.

## Source maps

Upload source maps during the production build using the provider's supported integration. Do not expose source-map tokens at runtime. Verify with a real event/release, because a successful build alone does not prove frames resolve.

## Verification

- Record the installed `@sentry/nextjs` version and the `dataCollection` (or `sendDefaultPii`) policy in client, server, and edge configs.
- Send a test request that carries a cookie, an `Authorization` header, a JSON body with a personal field, and a personal query param, and throw from its handler. Open the event and confirm every restricted category is absent or `[Filtered]`, including local variables.
- Trigger controlled client and server errors and record their event IDs.
- Confirm each error is captured once with correct environment/release tags.
- Inspect replay for masking and logs for scrubbing when either is enabled.
- Confirm the boundary recovery/reset path works.
- Verify source frames resolve to authored code, then remove the test path.
- Exercise tracing only at the configured sampling behavior and confirm cost-sensitive data is not attached to spans.

## Sources checked 2026-11-04

- Sentry v10 to v11 migration for Next.js (`dataCollection` default table, `withSentryConfig` path, span streaming, logs options, Vercel environment): https://docs.sentry.io/platforms/javascript/guides/nextjs/migration/v10-to-v11/
- Sentry Next.js options (`dataCollection` keys and defaults, available since 10.57.0, denylist, replay exclusion, logs opt-in below 10.71.0): https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/
- npm registry `@sentry/nextjs`: 10.57.0 on 9 Jun 2026, 10.71.0 on 24 Aug 2026, 11.0.0 on 23 Sep 2026, latest 11.10.0: https://www.npmjs.com/package/@sentry/nextjs
