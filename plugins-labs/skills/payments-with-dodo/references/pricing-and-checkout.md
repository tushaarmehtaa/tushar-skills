# Dodo pricing, checkout, and portal

Read this reference after detecting the official SDK version and existing provider. Dodo's docs use the `dodopayments` package and the Checkout Sessions API (checked 2026-11-04 against `dodopayments` 2.61.1). If the installed version differs or this date is more than 90 days old, re-check the SDK's `client.d.ts` and [the checkout session docs](https://docs.dodopayments.com/developer-resources/checkout-session) before copying a field name. For raw API shapes, prefer Dodo's official agent skill (`dodopayments/skills`) if installed, otherwise the docs.

## Contents

- [Catalog and environment](#catalog-and-environment)
- [Checkout session](#checkout-session)
- [Customer portal](#customer-portal)
- [Success and recovery UI](#success-and-recovery-ui)
- [Verification](#verification)

## Catalog and environment

Create a typed, server-only mapping. The browser submits only a catalog key.

```typescript
export const BILLING_PRODUCTS = {
  proMonthly: {
    productIdEnv: 'DODO_PRO_MONTHLY_PRODUCT_ID',
    entitlementSet: 'pro',
    mode: 'subscription',
  },
  credits100: {
    productIdEnv: 'DODO_CREDITS_100_PRODUCT_ID',
    entitlementSet: 'credits_100',
    mode: 'one_time',
  },
} as const;
```

A credit pack can be an app-ledger grant (as above) or a Dodo credit entitlement. Choose the source of truth before writing the mapping: see [credits](implementation-guide.md#credits).

Keep explicit test/live mappings and fail closed on the environment. The SDK's `environment` option defaults to `live_mode`, so an unset `DODO_PAYMENTS_ENVIRONMENT` cast to the union type silently talks to live. A typo such as `test` resolves to no base URL at all. `DODO_PAYMENTS_BASE_URL`, when set, overrides the environment (checked 2026-11-04: `dodopayments` 2.61.1 `client.js`).

```typescript
import DodoPayments from 'dodopayments';

const DODO_ENVIRONMENTS = ['test_mode', 'live_mode'] as const;
type DodoEnvironment = (typeof DODO_ENVIRONMENTS)[number];

function requireDodoEnvironment(): DodoEnvironment {
  const value = process.env.DODO_PAYMENTS_ENVIRONMENT;
  if (!DODO_ENVIRONMENTS.includes(value as DodoEnvironment)) {
    throw new Error('DODO_PAYMENTS_ENVIRONMENT must be exactly test_mode or live_mode');
  }
  return value as DodoEnvironment;
}

export const dodo = new DodoPayments({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY,
  environment: requireDodoEnvironment(),
  baseURL: null, // ignore DODO_PAYMENTS_BASE_URL so the validated environment decides
  webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
});
```

Run the check at module load or boot so a misconfigured deploy refuses to start instead of failing on the first checkout. Do not add a fallback value. Log the resolved environment name at startup, never the keys. Do not expose API or webhook keys to the browser.

## Checkout session

```typescript
import { dodo } from '@/lib/dodo';
import { BILLING_PRODUCTS } from '@/config/billing';

export async function POST(req: Request) {
  const user = await requireUser(req);
  const { productKey } = await validateCheckoutBody(req);
  const product = BILLING_PRODUCTS[productKey];
  if (!product) return Response.json({ error: 'Unknown product' }, { status: 400 });

  const productId = process.env[product.productIdEnv];
  if (!productId) throw new Error(`Missing ${product.productIdEnv}`);

  const session = await dodo.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    customer: { email: user.email, name: user.name },
    metadata: {
      accountId: user.accountId,
      userId: user.id,
      productKey,
    },
    return_url: `${process.env.APP_URL}/billing/return`,
  });

  return Response.json({ checkoutUrl: session.checkout_url });
}
```

Validate authenticated customer fields, allowed return origin, existing subscription/duplicate checkout policy, and product availability. Do not accept amount, price, credit count, or entitlement from the browser.

## Customer portal

Create a portal session from the stored Dodo customer ID. The SDK signature is `customerPortal.create(customerId, { return_url, send_email })` and the response field is `link` (checked 2026-11-04: [create customer portal session](https://docs.dodopayments.com/api-reference/customers/create-customer-portal-session.md)).

```typescript
export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user.dodoCustomerId) {
    return Response.json({ error: 'No billing customer' }, { status: 404 });
  }

  const session = await dodo.customers.customerPortal.create(user.dodoCustomerId, {
    return_url: `${process.env.APP_URL}/settings/billing`,
  });
  return Response.json({ portalUrl: session.link });
}
```

Adapt optional argument shape to the installed SDK version. Authorize the stored customer ID; never accept it from the browser.

## Success and recovery UI

The return route is not payment proof. Show a pending state and poll a server billing-status endpoint with a bounded backoff, or verify the checkout/session server-side when supported. Stop on active/final failure/timeout and provide recovery guidance.

Show current period end, scheduled cancellation, on-hold/payment-update action, invoice/portal access, and support path. Render from normalized server billing state, not URL parameters.

## Verification

- Unknown/tampered product keys are rejected.
- Test/live IDs and keys cannot mix.
- Boot fails when `DODO_PAYMENTS_ENVIRONMENT` is unset, empty, or any value other than `test_mode` or `live_mode`.
- Authenticated checkout metadata maps to the correct account and server catalog.
- Return UI remains pending until verified state changes and times out cleanly.
- Portal denies users without the stored customer and never accepts another customer ID.
- Server entitlement checks pass/deny for all billing states.
