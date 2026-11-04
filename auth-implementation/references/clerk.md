# Clerk implementation

Read this reference only after detecting Clerk and its installed major version (`@clerk/nextjs` 7.9.24 on npm at check time). Use `proxy.ts` on Next.js 16+ and `middleware.ts` on Next.js 15 and earlier. The code inside is the same. For API shapes beyond the rules here, use Clerk's official agent skill (`clerk/skills`) if installed, otherwise Clerk's docs for the installed version.

## Contents

- [Protect resources](#protect-resources)
- [Synchronize users](#synchronize-users)
- [Clerk with Supabase](#clerk-with-supabase)
- [Environment](#environment)
- [Verification](#verification)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Protect resources

Use `clerkMiddleware()` in the proxy/middleware file for Clerk request integration, then authorize next to data access. Clerk's guidance is to protect "as close to the resource as possible". `createRouteMatcher()` is deprecated and logs a runtime warning. Do not add it. When a project uses it for protection, move those checks into the code that reads or mutates the data.

Copy the matcher from Clerk's `clerkMiddleware()` reference for the installed version rather than from memory. At check time it has three entries. The `/__clerk/(.*)` entry is easy to miss and is required for Clerk's frontend API routes and the frontend API proxy:

```typescript
// proxy.ts on Next.js 16+, middleware.ts on <=15
import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware();

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
    '/__clerk/(.*)',
  ],
};
```

```typescript
import { auth } from '@clerk/nextjs/server';

export async function GET() {
  const { userId, orgId } = await auth();
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  await requireResourceAccess({ userId, orgId, permission: 'project:read' });
  // Read the authorized resource.
}
```

Use provider roles/permissions only where they match the product's authorization model. Always include tenant/resource ownership checks. `orgId` is the user's active organization, a selection. Check membership and role against the resource being touched.

## Synchronize users

Avoid a local mirror if session-token claims or a provider lookup are enough. Clerk recommends that path when it fits. When a mirror is required (for example, showing other users' names), use signed Clerk webhooks for:

- `user.created` and `user.updated`: upsert by Clerk user ID.
- `user.deleted`: apply the product's deletion or soft-deletion policy.
- `user.merged`: move records from `data.deleted_user` to `data.user`. A merge also sends `user.updated` and `user.deleted`, in any order relative to `user.merged`. Soft-delete on `user.deleted` so a later `user.merged` can still move the records.

In Next.js projects import the verifier from `@clerk/nextjs/webhooks`. Other frameworks use their own SDK's `/webhooks` export. A plain backend can use `@clerk/backend/webhooks`.

```typescript
import { verifyWebhook } from '@clerk/nextjs/webhooks';

export async function POST(request: Request) {
  let event;
  try {
    event = await verifyWebhook(request);
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }

  await processClerkEventIdempotently(event);
  return new Response('OK');
}
```

The webhook route must stay public. Exclude it from any auth checks in the proxy.

Use the provider event ID as a unique idempotency key and upsert by Clerk user ID. Verify selected primary-email status from the signed/provider payload. Do not accept name/email/avatar from an authenticated browser and treat it as authoritative. Do not merge a local user by email unless the product has an explicit, verified account-linking flow that proves control of both identities.

Backfill existing users. Return non-2xx for transient processing failures so Clerk retries, or acknowledge only after a durable inbox/queue write.

## Clerk with Supabase

Clerk session tokens must carry a `role: authenticated` claim before the Supabase third-party integration works. Configure the Clerk instance for Supabase compatibility first, then add the integration in Supabase. Without the claim, policies written `to authenticated` never match and queries fail without an obvious error.

Everything on the Supabase side (third-party registration, the `accessToken` client, grants, RLS on `auth.jwt() ->> 'sub'`, keys) belongs to the `supabase` skill. Clerk user IDs are text, so owner columns that store them are `text`, not `uuid`.

## Environment

```text
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SIGNING_SECRET=
```

Use names required by the installed SDK version. Keep secret and webhook keys server-only. Supabase variable names come from the `supabase` skill.

## Verification

- Test signed, invalid, duplicate, out-of-order, update, merge and deletion webhooks.
- Test account switching and organization/tenant changes.
- Test every protected resource as anonymous, another user, another tenant, and allowed owner/admin.
- With Supabase, decode a session token and confirm `role` is `authenticated`, then confirm two Clerk users cannot read or mutate each other's rows through the Data API.

## Sources checked 2026-11-04

- https://clerk.com/docs/reference/nextjs/clerk-middleware (updated 28 Oct 2026: `proxy.ts`/`middleware.ts`, default matcher with `/__clerk/(.*)`, `createRouteMatcher()` deprecated with a runtime warning, protect close to the resource)
- https://clerk.com/docs/guides/development/webhooks/syncing (updated 26 Oct 2026: `user.merged`, `@clerk/nextjs/webhooks`, `CLERK_WEBHOOK_SIGNING_SECRET`, prefer session-token claims when enough)
- https://supabase.com/docs/guides/auth/third-party/clerk (`role` claim requirement, JWT template deprecated 1 Apr 2025)
- https://registry.npmjs.org/-/package/@clerk/nextjs/dist-tags (latest 7.9.24)
