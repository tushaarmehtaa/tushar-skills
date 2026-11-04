# Grants and RLS

Read this when creating or auditing any table, view or function reachable through the Data API. Grants decide whether a role can reach an object at all. RLS decides which rows it sees. Postgres checks grants first.

## Contents

- [What changed](#what-changed)
- [One migration per exposed table](#one-migration-per-exposed-table)
- [Check default privileges](#check-default-privileges)
- [Functions, views, sequences and other schemas](#functions-views-sequences-and-other-schemas)
- [Debug 42501 versus empty results](#debug-42501-versus-empty-results)
- [Audit existing projects](#audit-existing-projects)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## What changed

Supabase used to grant `select`, `insert`, `update` and `delete` on every new `public` table to `anon`, `authenticated` and `service_role` through default privileges. That made each new table reachable on creation, including tables nobody had protected yet. Supabase is removing those automatic grants:

- New projects have defaulted to no automatic grants since a gradual rollout from 30 May 2026.
- Enforcement on existing projects was scheduled for 30 Oct 2026 (changelog published 28 Apr 2026). The Securing your API docs (updated 22 Oct 2026) still say existing projects auto-grant new `public` tables, and no first-party post confirms the switch happened.

So default privileges vary by project. On a switched project, a new `public` table needs an explicit `grant` before the Data API, GraphQL or `supabase-js` can see it. Tables that existed before a switch keep their grants. Direct Postgres connections (ORM, `psql`, app server) are unaffected. Explicit grants in the same migration as `create table` are correct in both states. Supabase's docs note that its own agent skill handles grants.

## One migration per exposed table

Treat the grant, RLS and policies as one unit. Put them in the same migration as `create table`.

```sql
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);
create index projects_owner_id_idx on public.projects (owner_id);

-- 1. Grants: no anon grant, so signed-out clients cannot reach this table.
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.projects to service_role;

-- 2. RLS
alter table public.projects enable row level security;

-- 3. Policies
create policy "owners read projects" on public.projects
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "owners update projects" on public.projects
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
```

Rules the template encodes:

- Grant per role, not all three by habit. `anon` and `authenticated` usually need different privileges.
- `service_role` bypasses RLS but not grants. If server code uses the secret key on this table, grant it. If nothing server-side touches the table, leave it out.
- Grant only the verbs a policy exists for. A `delete` grant with no delete policy is harmless under RLS, but it is noise in review.
- Do not write policies for `service_role`. It has `BYPASSRLS`.

## Check default privileges

Default privileges differ by project age and Data API settings. Run this read-only query locally or on a linked database to see what new objects receive:

```sql
select
  case d.defaclobjtype when 'r' then 'tables' when 'S' then 'sequences' when 'f' then 'functions' end as object_type,
  a.grantee::regrole as role,
  string_agg(a.privilege_type, ', ' order by a.privilege_type) as privileges
from pg_default_acl d
cross join lateral aclexplode(d.defaclacl) a
where d.defaclrole = 'postgres'::regrole
  and d.defaclnamespace = 'public'::regnamespace
  and a.grantee in ('anon'::regrole, 'authenticated'::regrole, 'service_role'::regrole)
group by 1, 2
order by 1, 2;
```

No rows means new objects get nothing until you grant. Write explicit grants either way. Local `supabase start` databases and the hosted project can differ, so a migration that works locally on permissive defaults can fail in production with `42501`.

## Functions, views, sequences and other schemas

- **Functions.** RLS does not apply to functions. Postgres grants `execute` to `PUBLIC` on new functions by default, and a schema-level revoke cannot remove that. For a sensitive function, `revoke execute ... from public, anon` and grant `execute` only to the roles that call it. Review every `security definer` function and pin `set search_path = ''`.
- **Views.** A view runs with its owner's privileges unless it is created `with (security_invoker = true)`. Grant on the view, not only the base table, and confirm RLS on the base table still applies.
- **Sequences.** If inserts draw from a `serial` sequence, the inserting role needs `usage` on that sequence. A missing sequence grant also returns `42501`. UUID keys avoid this.
- **Other schemas.** The change targets defaults in `public` only. `storage`, `auth`, `realtime` and custom schemas keep their existing grants and defaults. A custom schema exposed through the Data API still needs deliberate grants. A dedicated `api` schema makes the exposed surface easier to audit.

## Debug 42501 versus empty results

| Symptom | Cause | Fix |
|---|---|---|
| `42501 permission denied for table x` | The role has no grant | Add the grant in a migration. The PostgREST `hint` names the exact statement. |
| `42501` with the secret key | `service_role` has no grant | Grant `service_role`. Bypassing RLS does not bypass grants. |
| Empty array, no error | Grant exists, no policy matched | Debug the policy and the JWT claims. |
| Works locally, `42501` remotely | Local defaults are permissive | Make the grant explicit in the migration. |

Never fix a `42501` by restoring broad default privileges on the whole schema. That re-exposes every future table.

## Audit existing projects

Tables created under auto-grant defaults may still carry the old broad grants, including `anon` on tables that should be private. When auditing, list grants per table, compare them with the access matrix, and propose per-table `revoke all on table public.x from anon` (or narrower) migrations. Revoking on a live table can break a running app, so confirm with the user before applying. The dashboard's Data API exposure badge and Security Advisor list tables worth reviewing.

## Sources checked 2026-11-04

- https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically (published 28 Apr 2026: scheduled rollout dates, 42501 shape, grant + RLS + policy as a unit, unaffected schemas, Supabase agent skill handles grants)
- https://supabase.com/docs/guides/api/securing-your-api (updated 22 Oct 2026: grant examples, default-privileges query, function `execute` via `PUBLIC`, bundle grants with RLS in one migration)
- https://supabase.com/docs/guides/getting-started/api-keys (grants checked before RLS, missing grant errors even for `service_role`)
