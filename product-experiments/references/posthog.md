# PostHog experiment adapter

Use this adapter only when PostHog is already installed or explicitly selected. It covers experiment behavior only: exposure, flag evaluation, overrides, and rollout.

For PostHog installation, initialization, identity, event capture, and server flushing, use the `analytics` skill's PostHog reference when it is available. Otherwise use PostHog's official agent skill (`posthog-instrumentation`) if installed, or PostHog's docs. Do not add a second client or duplicate provider.

Vendor facts here were checked on 2026-11-04. Re-check the source before acting on one if that date is more than about 90 days old or the installed SDK version differs materially.

## Detect the existing experiment setup

Inspect existing flag keys, experiments and their exposure criteria, cohorts, groups, where each flag is read (server, client, hooks, bootstrap), and any test override mechanism. Extend the project's conventions.

## Evaluation is exposure by default

In PostHog, reading a flag is the exposure event unless you change it:

- `getFeatureFlag()` in the browser, or reading a flag from a server-side `evaluateFlags` result, sends `$feature_flag_called` with `$feature_flag` and `$feature_flag_response`. PostHog counts that as exposure.
- PostHog counts one exposure per user per variant. Metric events count only after the user's first exposure.
- The web SDK deduplicates `$feature_flag_called` per identity and caches it across sessions in localStorage. It does not fire again until `identify` or `reset`. Mobile SDKs dedup per session. Server SDK dedup is in memory and resets on restart.
- Users exposed to more than one variant are removed from analysis by default. The alternative setting analyzes them under their first variant.

So the methodological rule (exposure is the moment treatment can affect behavior) becomes a code-placement rule:

1. Evaluate the flag at the point of treatment, with the intended stable distinct ID or group key, after `identify` on the client.
2. If the flag must be read earlier (server render, routing, bootstrap, prefetch, a layout that wraps many pages), switch the experiment's exposure criterion to a custom event fired at the point of treatment. That event must carry `$feature/<flag-key>` set to the variant value. Metric events do not need it.
3. When launching an experiment on a flag that was already being evaluated, returning web users may never re-send `$feature_flag_called`. Set `advanced_feature_flags_dedup_per_session: true` in the browser init, or use a custom exposure event.
4. Use one exposure source per experiment. Do not count both `$feature_flag_called` and a custom event.
5. Record the experiment version and eligibility context alongside exposure if the analysis needs them. PostHog's exposure event does not carry your version.

Check which calls in the installed SDK send `$feature_flag_called` (React hooks wrap them) by evaluating with a test identity and watching the live events view.

## Client versus server evaluation

Prefer server evaluation for routing, permissions, pricing, API behavior, and initial-render content when the runtime supports it. Client evaluation can be appropriate for post-hydration UI behavior. Use the same `distinct_id` on both sides, or assignment and exposure split.

Test:

- loading/unknown state;
- provider timeout or outage;
- identity unavailable;
- assignment consistency across server and client;
- evaluation before and after `identify` without flag persistence, which can expose one person to two variants;
- hydration/layout effects;
- data-region host and key type.

Feature flags are not authorization. Enforce access control independently.

## Local and test overrides

Use the project's existing override mechanism or add a development/test-only provider abstraction. Prevent production activation through environment validation. Tests should cover control, every variant, unknown flag, provider failure, and kill switch.

## Rollout checklist

- Start disabled or at the agreed safe allocation.
- Confirm eligibility and exclusions with known test identities.
- Observe exposure events with the right variant value, then outcome events, in the intended project/environment.
- Reconcile variant counts and run your own sample-ratio check. PostHog's built-in SRM check starts at 100 exposures with a p < 0.001 threshold.
- Monitor errors, latency, support signals, and guardrails.
- Widen only when the prewritten rollout gate passes.
- Document graduation/removal and stale-flag cleanup.

## Security and privacy

- Keep management/personal API credentials out of client bundles.
- Minimize person properties and avoid sensitive experiment context.
- Follow the project's consent, retention, and deletion behavior.
- Treat provider dashboards as external systems with least-privilege access.

## Sources checked 2026-11-04

- PostHog experiment exposures (`$feature_flag_called`, one exposure per user per variant, web dedup across sessions, `advanced_feature_flags_dedup_per_session`, `$feature/<flag-key>` on custom exposure events, multiple-variant handling, SRM threshold): https://posthog.com/docs/experiments/exposures
