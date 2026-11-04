# Keys and sessions

Read this when choosing API keys, wiring Supabase clients, checking sessions on the server, migrating off legacy keys, or connecting a third-party auth provider.

## Contents

- [API keys](#api-keys)
- [Legacy key migration](#legacy-key-migration)
- [JWT signing keys](#jwt-signing-keys)
- [Server session checks](#server-session-checks)
- [SSR refresh](#ssr-refresh)
- [Third-party auth](#third-party-auth)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## API keys

An API key says what is calling (web page, app, server). Supabase Auth says who.

| Key | Format | Postgres role | Where it goes |
|---|---|---|---|
| Publishable | `sb_publishable_...` | `anon`, or `authenticated` once a user signs in | Anything shipped: browser, mobile, CLI |
| Secret | `sb_secret_...` | `service_role` (`BYPASSRLS`) | Servers, Edge Functions, jobs with their own authorization |
| Legacy `anon` | long-lived JWT (`eyJ...`) | `anon` | Deprecated |
| Legacy `service_role` | long-lived JWT (`eyJ...`) | `service_role` | Deprecated |

- Publishable and secret keys are not JWTs. Send them on the `apikey` header. Anything that tries to verify one as a JWT fails.
- Supabase rejects a secret key sent from a browser (by `User-Agent`) with 401. That is a backstop, not a boundary. Never ship one.
- Use one secret key per backend component so a leak means rotating one key.
- Environment names the docs use: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`. Keep the project's existing names when they are already consistent. Add names, never values, to `.env.example`.
- A tutorial or tool that asks for a long key starting with `eyJ` was written for legacy keys.

## Legacy key migration

Supabase is deprecating `anon` and `service_role` keys "by the end of 2026". The changelog lists deletion as "Late 2026, TBC". Its timetable also says projects restored from 1 Nov 2025 come back without legacy keys. A project that still depends on them will break when they are deleted, so treat migration as due now:

1. Confirm publishable and secret keys exist (Dashboard: Settings > API Keys). Creating them does not revoke legacy keys. Both systems work side by side.
2. Swap environment variables and client construction to the new keys. In Edge Functions, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` carry legacy keys. Use the secret key path the installed `@supabase/server` or runtime docs describe.
3. Remove code that verifies Supabase JWTs with the shared legacy JWT secret. Use `getClaims()` or the project JWKS.
4. Deploy, run the verification below, then hand the user the dashboard step to disable legacy keys. Do not disable them yourself.

## JWT signing keys

Supabase signs user access tokens with JWT signing keys. Asymmetric keys are the default for new projects: ES256 (P-256) is recommended, RS256 is supported, and HS256 with a shared secret is "not recommended for production". Older projects may still use the legacy JWT secret until someone runs the dashboard migration. Rotation is a dashboard action with downtime risk if code still verifies with the old secret, so leave it to the user and name the code that must change first.

## Server session checks

- Protect pages, Server Actions, Route Handlers and data with `supabase.auth.getClaims()`. It verifies the token signature on every call: locally against a cached JWKS when the project uses asymmetric keys, or through the Auth server on a symmetric secret. Claims come from the verified JWT.
- Never trust `supabase.auth.getSession()` in server code, including `proxy.ts`/`middleware.ts`. It reads the cookie without revalidating it, and anyone can forge a cookie.
- A client-side auth hook only shapes UI. Authorization stays in RLS and server checks.

## SSR refresh

With `@supabase/ssr` (0.12.7 on npm at check time):

- Create a client per request with the `getAll`/`setAll` cookie adapter. Await async framework cookie APIs.
- Server Components cannot write cookies, so the refresh runs in the request interceptor. It calls `getClaims()`, which refreshes a near-expiry token, and writes the refreshed cookies onto both the request and the response.
- File name follows the installed Next.js major: `proxy.ts` exporting `proxy` on 16+, `middleware.ts` exporting `middleware` on 15 and earlier. A `proxy.ts` on 15 is never called, so sessions never refresh and users get signed out. The Supabase code inside is the same.
- Copy the interceptor body from Supabase's official agent skill or the creating-a-client docs for the installed version. Do not hand-write the cookie plumbing.

## Third-party auth

Use the native third-party auth integration. The JWT-template approach (sharing the Supabase JWT secret with the provider) is deprecated.

- **Provider tokens must carry `role: authenticated`.** For Clerk, configure the Clerk instance for Supabase compatibility (Clerk's "Connect with Supabase" page, or customize session tokens to add the `role` claim) before adding the integration in Supabase. Without the claim, requests do not run as `authenticated`, and policies written `to authenticated` never match.
- Register the provider in the Supabase dashboard, or in `supabase/config.toml` (`[auth.third_party.clerk]`) for local development.
- Pass the provider's session token through the `accessToken` callback on `createClient` with the publishable key. That client respects RLS.
- Policies read provider claims with `auth.jwt()`, for example `(select auth.jwt() ->> 'sub')` compared to a `text` owner column. Clerk organization claims (`org_id`, `org_role`, or the compact `o` claim) work for tenant policies. Confirm which claim shape the installed Clerk session token version emits.
- `auth.uid()` assumes a UUID subject. Third-party subjects such as Clerk's `user_...` IDs are text.

## Sources checked 2026-11-04

- https://supabase.com/docs/guides/getting-started/api-keys (key types, role mapping, browser 401, env names, legacy keys deprecated "by the end of 2026", updated 30 Oct 2026)
- https://supabase.com/changelog/29260-upcoming-changes-to-supabase-api-keys (timetable: projects restored from 1 Nov 2025 lack legacy keys, deletion "Late 2026, TBC")
- https://supabase.com/docs/guides/auth/signing-keys (ES256/RS256/HS256 guidance, `getClaims()` after rotation)
- https://supabase.com/docs/guides/auth/server-side/creating-a-client (`getClaims()` versus `getSession()`, `proxy.ts` versus `middleware.ts`)
- https://supabase.com/docs/guides/auth/third-party/clerk (updated 8 Jun 2026: `role` claim, `config.toml`, `accessToken`, JWT template deprecated 1 Apr 2025)
- https://registry.npmjs.org/@supabase/ssr (latest 0.12.7) and https://registry.npmjs.org/@supabase/supabase-js (latest 2.119.0)
