# Credit payment providers

Read this reference after detecting the existing provider and installed SDK version. Implement one provider path. Provider facts here were checked 2026-11-04 against the sources at the end; re-check a fact before relying on it if that date is more than 90 days old or the installed SDK differs. For raw API shapes, prefer the provider's official agent skill if installed, otherwise its docs.

## Contents

- [Shared checkout contract](#shared-checkout-contract)
- [Stripe](#stripe)
- [Lemon Squeezy](#lemon-squeezy)
- [Dodo Payments](#dodo-payments)
- [Webhook processing](#webhook-processing)
- [Verification](#verification)

## Shared checkout contract

The browser submits only a server-owned pack key. The server maps that key to provider price/product ID, currency, and credit amount.

```text
POST /api/billing/credit-checkout
authenticated body: { pack: "starter" }
server lookup: starter -> provider product/price -> 100 credits
```

Attach stable internal account/user ID and pack key as provider metadata. Never accept `credits`, `amount_cents`, price IDs outside an allow-list, or user identity as authoritative browser input.

## Stripe

Use the installed Stripe SDK’s Checkout Session pattern and a server-owned `price` mapping. Fulfill on `checkout.session.completed` when `payment_status` is not `unpaid`, and on `checkout.session.async_payment_succeeded` for delayed payment methods. Verify the `Stripe-Signature` header over the raw body with the endpoint secret (`constructEvent`). Store both event ID and payment/session reference as unique identifiers where useful.

Stripe Billing has credit grants: monetary credits with priority, expiry, and price scoping, backed by an append-only ledger, emitting `billing.credit_grant.*` events. They apply only to metered subscription items at invoice finalization and cannot be used as stored value. They reduce an invoice; they do not gate usage in real time. Use them when the commercial model is "prepaid dollars against a metered bill". Keep the application ledger when the product spends unit credits per action and must refuse work at zero.

**Stripe Managed Payments** is Stripe's merchant-of-record product, generally available since 22 Apr 2026 in 39 countries, limited to eligible digital-product tax codes. For a new build that wants a merchant of record and has no provider yet, present it alongside Dodo Payments and check that the product's tax code is eligible. The credit ledger and webhook rules below do not change.

## Lemon Squeezy

Check Lemon Squeezy's status before building anything new on it. Stripe acquired Lemon Squeezy in 2024. On 16 Apr 2026 Lemon Squeezy said its team is building Stripe Managed Payments and that its goal is an easy migration path for Lemon Squeezy users. `@lemonsqueezy/lemonsqueezy.js` was last published as 4.0.0 on 5 Nov 2024.

- **Existing Lemon Squeezy integration:** maintain it. Tell the user about the Stripe Managed Payments migration path and keep the credit ledger provider-neutral (internal pack keys, provider references only in `external_reference`) so a move does not rewrite balances.
- **New build:** do not default to Lemon Squeezy. Ask whether the user wants a merchant of record, and if so offer Stripe Managed Payments or Dodo Payments.

For an existing integration, use the server-owned variant mapping and pass the stable account/user ID plus pack key as custom data (`checkout_data.custom` via the API, `checkout[custom][...]` on a checkout link). It returns in webhooks as `meta.custom_data`, with values as strings. Verify the webhook signature exactly as the Lemon Squeezy docs specify and handle only the paid/order state that guarantees funds.

## Dodo Payments

Use the official `dodopayments` SDK (2.61.1 when checked) and `checkoutSessions.create` with a server-owned `product_cart` (required, up to 20 items). Store account/user ID plus pack key in `metadata`. Prefer the SDK's `webhooks.unwrap` helper and Dodo's webhook events guide. Dodo also has native credit entitlements: grants, FIFO meter deductions, expiry, rollover, four overage modes, a per-customer ledger, and `credit.*` webhooks. Decide deliberately whether the application ledger or Dodo is the source of truth, and do not update both without reconciliation. Dodo does not block usage when a balance reaches zero, so the application must still gate requests on its own balance check either way. The `payments-with-dodo` skill covers the rest of the Dodo lifecycle.

## Webhook processing

1. Read the raw body and verify signature/timestamp with the provider-supported helper.
2. Insert a webhook-inbox/event row with a unique provider event ID.
3. If processing synchronously, grant credits and mark the event complete in a database transaction. Return non-2xx for transient failure so the provider retries.
4. If acknowledging immediately, first durably enqueue/store the event, then return success and process with retry/dead-letter monitoring.
5. Resolve pack value from the server-owned mapping, not mutable metadata credit amounts alone. Cross-check product/price, currency, amount, payment status, and environment.
6. Grant with the payment/event reference as the ledger idempotency key.
7. Handle refunds/disputes according to the explicit clawback/debt policy and link reversal entries to the purchase.

Do not “always return 200” after a database error in a synchronous handler; that permanently discards the provider’s retry opportunity.

## Verification

- Unknown/tampered pack keys are rejected before checkout.
- Test and live product IDs cannot cross environments.
- Valid, invalid, duplicate, concurrent, and out-of-order events behave deterministically.
- A transient database failure is retried or remains in a durable queue.
- Refund/dispute behavior matches the documented balance policy.
- Ledger, cached balance, provider payment, and UI reconcile.

## Sources checked 2026-11-04

- Stripe fulfillment events: https://docs.stripe.com/checkout/fulfillment
- Stripe credit grants: https://docs.stripe.com/billing/subscriptions/usage-based/billing-credits , https://docs.stripe.com/api/billing/credit-grant/object
- Stripe Managed Payments GA (22 Apr 2026): https://docs.stripe.com/payments/managed-payments/changelog
- Lemon Squeezy status (16 Apr 2026): https://www.lemonsqueezy.com/blog/2026-update
- Lemon Squeezy custom data: https://docs.lemonsqueezy.com/help/checkout/passing-custom-data
- Lemon Squeezy SDK: npm `@lemonsqueezy/lemonsqueezy.js` 4.0.0, published 2024-11-05
- Dodo checkout sessions: https://docs.dodopayments.com/api-reference/checkout-sessions/create
- Dodo credit-based billing: https://docs.dodopayments.com/features/credit-based-billing
