# Pricing and entitlement design

Read this reference when the task includes pricing architecture, tier presentation, feature gates, subscription states, or credits. Commercial choices require product evidence; do not manufacture tiers or urgency.

## Contents

- [Define the commercial model](#define-the-commercial-model)
- [Model entitlements](#model-entitlements)
- [Credits](#credits)
- [Present pricing](#present-pricing)
- [Pricing experiments](#pricing-experiments)
- [Verification](#verification)

## Define the commercial model

Infer existing plans, prices, trials, limits, and product IDs from server config and Dodo dashboard mappings. Ask only about unresolved choices. Record:

- one-time, subscription, credit, seat, or usage model;
- currency and tax-inclusive/exclusive display;
- monthly/annual periods and truthful annual savings;
- trial start/end and payment-method requirements;
- upgrade/downgrade proration and effective timing;
- cancellation/refund policy;
- exact capabilities and limits granted.

Do not add a decoy tier, “most popular” badge, urgency, or savings claim without evidence. Do not gate core data access or cancellation behind a higher plan.

## Model entitlements

Define capabilities and quantitative limits independently of display names:

```typescript
export type Entitlement =
  | 'export:data'
  | 'api:access'
  | 'team:manage';

export type BillingState = {
  status:
    | 'free'
    | 'trialing'
    | 'active'
    | 'past_due'
    | 'on_hold'
    | 'paused'
    | 'cancel_scheduled'
    | 'expired';
  entitlements: ReadonlySet<Entitlement>;
  currentPeriodEnd?: Date;
  pastDueEndsAt?: Date;
};
```

Entitlement rule per status. Dodo's `SubscriptionStatus` is `pending | active | on_hold | paused | cancelled | failed | expired | past_due`; the app adds `free`, `trialing` and `cancel_scheduled` (checked 2026-11-04: [subscriptions](https://docs.dodopayments.com/features/subscription), [entitlements](https://docs.dodopayments.com/features/entitlements/introduction)).

| Status | Paid entitlements | Rule |
|---|---|---|
| `active`, `trialing` | keep | Normal access. |
| `cancel_scheduled` | keep until `currentPeriodEnd` | `cancel_at_next_billing_date` is true. Show the end date. |
| `past_due` | keep until `pastDueEndsAt` | A renewal failed and a merchant-enabled grace period is open. Do not revoke on `subscription.past_due`. Show a payment-update prompt. Store `past_due_ends_at` from the payload. Dodo moves the subscription to `on_hold` or `cancelled` when the window ends. |
| `on_hold` | revoke | Renewal or plan-change charge failed and renewals stopped. Recoverable: show the payment-update path. |
| `paused` | revoke | Merchant paused billing. Dodo revokes access immediately, not at period end. Re-grant on `subscription.unpaused`. A paused subscription whose settlement invoice fails can sit in `on_hold` while `paused_at` stays set; resolve that from the fetched subscription, not the last event alone. |
| `expired`, `free` | none | Keep data access and export available. Map Dodo `cancelled` here once any paid-through period ends, and `failed` (creation failed) to `free`. |

Grace periods are off by default in Dodo, so `past_due` appears only when the merchant enables one. Model it anyway: the setting can change without a code deploy.

Server checks resolve the latest normalized billing state. Avoid storing only `users.plan = 'pro'`; that cannot represent scheduled cancellation, period boundaries, add-ons, grandfathering, or recovery.

```typescript
export async function requireEntitlement(userId: string, entitlement: Entitlement) {
  const state = await getBillingState(userId);
  if (!state.entitlements.has(entitlement)) {
    throw new BillingAccessError(entitlement);
  }
}
```

Use usage reservations/counters for quantitative limits rather than a simple Boolean gate.

## Credits

Dodo has native credit entitlements: grants attached to products, meter deductions, expiry, rollover, overage, a per-customer ledger, and `credit.*` webhooks (`credit.added`, `credit.deducted`, `credit.expired`, `credit.rolled_over`, `credit.rollover_forfeited`, `credit.overage_charged`, `credit.overage_reset`, `credit.manual_adjustment`, `credit.balance_low`) (checked 2026-11-04: [credit-based billing](https://docs.dodopayments.com/features/credit-based-billing), [webhook events guide](https://docs.dodopayments.com/developer-resources/webhooks/intents/webhook-events-guide)).

Decide deliberately which system holds the balance before building:

- **Dodo is the source of truth** when credits are granted by Dodo products and usage is reported to Dodo meters. Mirror the balance from `credit.*` events and the credit ledger API for display. Dodo does not block usage when a balance reaches zero, so the app must still check the balance before serving a request and choose an overage behavior on purpose.
- **The app ledger is the source of truth** when usage needs reservations, variable final cost, promotions, or atomic spend against concurrent requests. Treat Dodo purchases as grant events into that ledger and do not configure Dodo credit entitlements on the same product. The `credit-metering` skill owns that ledger design.

Never update both balances without a reconciliation job that names one of them as authoritative.

## Present pricing

Pricing UI must derive from the same server-owned catalog used for checkout. Show:

- exact billing period/currency and tax wording;
- trial and renewal terms;
- meaningful feature/limit differences;
- current plan, scheduled changes, and effective dates;
- accessible comparison and CTA states;
- a clear manage/cancel/refund path.

The return/success page displays “confirming” until server billing state reflects a verified provider event or a server-side provider lookup. Never display a query-string `plan` as proof of upgrade.

## Pricing experiments

For a price, packaging, or paywall experiment, use the `product-experiments` skill. Keep every variant inside the same server-owned catalog so checkout, entitlements, and tax/renewal disclosure stay correct for each arm.

## Verification

- Catalog, UI display, checkout mapping, and server entitlements agree.
- Unknown products/features deny safely.
- Free, trial, active, past-due (inside and after the grace window), on-hold, paused, unpaused, scheduled-cancel, expired, and grandfathered states grant and render correctly.
- If credits are used, one system is named the balance source of truth and the app blocks usage at zero when overage is not intended.
- Upgrade/downgrade/refund timing matches provider behavior and policy.
- Accessibility, currency/tax, and renewal disclosures are reviewed.
