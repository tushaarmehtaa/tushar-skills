# Existing Auth.js / NextAuth projects

Read this reference only when the project already uses Auth.js/NextAuth. Do not add Auth.js to a new project: v5 has never shipped a stable release, and Auth.js has been in security-patch mode under the Better Auth team since 22 Sep 2025, which recommends Better Auth for new projects. Use [Better Auth](better-auth.md) when the user wants a self-hosted library for a new project. Do not migrate a working Auth.js integration unless the user asks.

## Contents

- [Detect the major version](#detect-the-major-version)
- [v5 beta shape](#v5-beta-shape)
- [v4 shape](#v4-shape)
- [Session and authorization](#session-and-authorization)
- [Adapters and account linking](#adapters-and-account-linking)
- [Environment](#environment)
- [Verification](#verification)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Detect the major version

Read the installed `next-auth` version from the lockfile, not the range in `package.json`.

| Installed | Meaning |
|---|---|
| `4.x` | Stable v4. npm `latest` is 4.24.15 at check time, so a plain `npm i next-auth` installs this. |
| `5.0.0-beta.x` | v5 beta (5.0.0-beta.32 at check time). Pinned beta, no stable v5 exists. |

Match every example, import and environment name to the detected major. Mixing v4 and v5 shapes is the common failure: v5 code after a plain install, or v4 `getServerSession` in a v5 project. Do not upgrade v4 to the v5 beta as a side effect of another task.

## v5 beta shape

Configuration lives in `auth.ts`. The route file only re-exports handlers.

```typescript
// auth.ts
import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [GitHub],
  // Add an adapter/session strategy only after inspecting the existing schema.
});
```

```typescript
// app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/auth';

export const { GET, POST } = handlers;
```

Do not place the `NextAuth()` destructuring in `route.ts` and omit `GET`/`POST`. The route would not expose handlers. Server code reads the session with `auth()`.

## v4 shape

v4 keeps options in an exported `authOptions` object, builds the handler with `NextAuth(authOptions)` in the route file, and reads sessions on the server with `getServerSession(authOptions)`. Keep that structure. Look up exact signatures in the v4 docs for the installed minor.

## Session and authorization

Read the session on the server (`auth()` in v5, `getServerSession(authOptions)` in v4) and enforce resource/tenant authorization next to access.

```typescript
import { auth } from '@/auth'; // v5

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await requireProjectAccess(session.user.id);
}
```

Add TypeScript module augmentation when placing database IDs/roles on the session. Do not trust client session fields as the only authorization boundary. Use `proxy.ts` on Next.js 16+ and keep `middleware.ts` on 15 and earlier.

## Adapters and account linking

Use the adapter package documented for the installed major, and inspect its required schema and existing migrations before adding it. Provider account records, verification tokens, sessions, and users have distinct lifecycle rules. An adapter does not make account linking safe:

- allow automatic linking only under provider/documented guarantees;
- require verified email and explicit reauthentication when linking identities;
- preserve unique provider-account constraints;
- handle deleted/revoked accounts and database cleanup deliberately.

Callbacks must not assume a database user exists at a lifecycle point unless the installed adapter/version guarantees it. Test first-login and repeated-login behavior.

## Environment

v5 beta uses `AUTH_SECRET` and provider-specific `AUTH_*` variables. v4 uses `NEXTAUTH_SECRET` and `NEXTAUTH_URL`. Use the set the installed major expects and the project's existing convention instead of adding both sets blindly.

Keep OAuth client secrets and auth secrets server-only. Add names, not values, to `.env.example`.

## Verification

- Confirm the installed major and that every touched file uses that major's API.
- Test provider callback/handler routes and CSRF/state behavior.
- Test new/returning login, logout, expiry/refresh, denied account, and account linking.
- Test database/session strategies if both are supported.
- Test anonymous, other-user, other-tenant, and non-admin access to protected resources.
- Run schema migrations plus lint/type/test/build.

## Sources checked 2026-11-04

- https://better-auth.com/blog/authjs-joins-better-auth (22 Sep 2025: Better Auth team maintains Auth.js, security patches and urgent issues only, recommends Better Auth for new projects)
- https://registry.npmjs.org/-/package/next-auth/dist-tags (`latest` 4.24.15, `beta` 5.0.0-beta.32)
- https://nextjs.org/docs/app/api-reference/file-conventions/proxy (`proxy.ts` from Next.js 16)
