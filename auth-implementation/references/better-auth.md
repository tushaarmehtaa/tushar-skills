# Better Auth implementation

Read this reference when the project already uses Better Auth, or when the user chose a self-hosted library for a new project. Do not swap an existing provider for Better Auth without an explicit user decision. This file holds the judgment. For API shapes (config options, handler mounting, client methods, plugin setup), use Better Auth's official agent skill (`better-auth/skills`) if installed, otherwise the Better Auth docs for the installed version (`better-auth` 1.7.17 on npm at check time).

## Contents

- [Sessions](#sessions)
- [Account linking](#account-linking)
- [Organizations and tenants](#organizations-and-tenants)
- [Database schema and migrations](#database-schema-and-migrations)
- [Route protection](#route-protection)
- [Environment](#environment)
- [Verification](#verification)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Sessions

- Sessions are database-backed. The `session_token` cookie identifies a server-side session row.
- `session.cookieCache` adds a short-lived `session_data` cookie so reads skip the database. Revocation (sign-out elsewhere, ban, password reset) does not reach a cached cookie until it expires. Keep the cache short, or bypass it (`disableCookieCache`) on sensitive reads.
- Server code reads the session with `auth.api.getSession({ headers })`. Never trust a session object the browser sends.
- Some endpoints require a fresh session (`session.freshAge`, 1 day by default). Keep the check on for account deletion and credential changes.
- Revoke other sessions on password change and reset. `revokeSessionsOnPasswordReset` is off by default.
- In Next.js Server Actions that set cookies, add the `nextCookies()` plugin last in the plugin array.

## Account linking

Linking is on by default. When an OAuth sign-in's email matches an existing user, Better Auth links implicitly if the provider reports the email as verified or the provider is listed in `trustedProviders`. Rules:

- Link only on a verified email. Do not add a provider to `trustedProviders` unless it guarantees verified emails for the way the app configures it. Trusted providers link even without verification, which Better Auth warns increases account-takeover risk.
- Enable `emailAndPassword.requireEmailVerification` when email/password sign-up exists. Without it, an attacker can register the victim's email with a password before the victim ever signs in, then inherit the account when the victim's OAuth sign-in links to it.
- Keep `allowDifferentEmails` off unless the product has an explicit settings-page linking flow for providers without matching emails.
- Prefer `disableImplicitLinking: true` with explicit `linkSocial()` from an authenticated settings page when the product does not need silent linking.
- Linking never changes the user's `email` or `emailVerified`. Do not build flows that assume it does.

## Organizations and tenants

Use the `organization` plugin when the product has teams or tenants, and map its roles to the access matrix.

- `activeOrganizationId` on the session is the user's selection, not proof of access. Check membership and permission against the organization that owns the resource on every protected read and mutation (`auth.api.hasPermission` or an equivalent query).
- By default any user can create an organization. Set `allowUserToCreateOrganization` and limits to match the product.
- Invitations: set `requireEmailVerificationOnInvitation: true` when invitation IDs could be visible outside the invitee's mailbox or are predictable.
- Store tenant ownership on application tables as the organization ID, and filter by it server-side.

## Database schema and migrations

- Configure the database adapter that matches the project's ORM (Drizzle, Prisma, Kysely built-in, or a supported database).
- Generate schema with the CLI matching the installed version (`npx auth@latest generate` at check time; older projects may use `@better-auth/cli`). With Prisma or Drizzle, commit the generated schema and apply it through the ORM's own migration tool. `npx auth@latest migrate` applies directly and works only with the built-in Kysely adapter.
- Re-run generation after adding or removing plugins. Plugins add tables and columns.
- Run `npx auth@latest check` in CI or before deploy to confirm the database holds what Better Auth writes.
- Review generated migrations like any other schema change. Never apply them to a remote database without explicit scope.
- With Supabase Postgres, Better Auth connects directly, so Supabase Data API grants and RLS do not protect these tables. If the app also uses the Data API, follow the `supabase` skill and keep auth tables out of exposed schemas.

## Route protection

- Mount the handler at the documented catch-all route (`/api/auth/[...all]` in Next.js).
- A proxy/middleware check with `getSessionCookie` only sees that a cookie exists. Better Auth's own docs mark it "not secure". Use it for optimistic redirects only.
- Validate the session with `auth.api.getSession` in every page, Server Action and Route Handler that reads or mutates protected data, then run the resource and tenant check.
- Use `proxy.ts` on Next.js 16+ and `middleware.ts` on 15 and earlier.

## Environment

```text
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
```

The secret must be at least 32 characters of high entropy. Rotate through `BETTER_AUTH_SECRETS` rather than replacing the secret in place. Provider client IDs and secrets stay server-only. Add names, not values, to `.env.example`.

## Verification

- Test sign-up, sign-in, sign-out, session expiry, and revocation with cookie cache on.
- Test linking: same-email OAuth after an unverified password sign-up must not grant access to the existing account.
- Test organization switching: a user with an active organization must not read another organization's resources by changing an ID.
- Test anonymous, other-user, other-tenant, and non-admin access to every protected resource.
- Run `npx auth@latest check`, migrations, and lint/type/test/build.

## Sources checked 2026-11-04

- https://better-auth.com/blog/authjs-joins-better-auth (Better Auth recommended for new projects over Auth.js)
- https://better-auth.com/docs/installation (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRETS`, `npx auth@latest generate|migrate`)
- https://better-auth.com/docs/concepts/cli (`generate`, `migrate` Kysely-only, `check`)
- https://better-auth.com/docs/concepts/users-accounts (implicit linking, `trustedProviders`, `disableImplicitLinking`, `allowDifferentEmails`, email unchanged on link)
- https://better-auth.com/docs/authentication/email-password (`requireEmailVerification`, `revokeSessionsOnPasswordReset` off by default)
- https://better-auth.com/docs/concepts/session-management (`session_token`, `cookieCache`, `freshAge`, `disableCookieCache`)
- https://better-auth.com/docs/plugins/organization (`allowUserToCreateOrganization`, `requireEmailVerificationOnInvitation`, `hasPermission`)
- https://better-auth.com/docs/integrations/next (`toNextJsHandler`, `nextCookies()`, `getSessionCookie` optimistic only)
- https://registry.npmjs.org/-/package/better-auth/dist-tags (latest 1.7.17) and https://github.com/better-auth/skills
