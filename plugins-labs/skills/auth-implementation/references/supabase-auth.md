# Supabase Auth implementation

Read this reference only when the project uses Supabase Auth. It covers the identity model and profile synchronization. The `supabase` skill owns grants, RLS, API keys, SSR clients and server session checks. The one rule to apply even without it: protect server pages and data with `supabase.auth.getClaims()`, never `getSession()`, and give every new Data API table explicit grants plus RLS in the same migration, since default grants vary by project (checked 2026-11-04: https://supabase.com/docs/guides/auth/server-side/creating-a-client, https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically).

## Contents

- [Identity model](#identity-model)
- [Profile synchronization](#profile-synchronization)
- [Verification](#verification)

## Identity model

- `auth.users` owns authentication identities. Decide whether the app needs a `public` profile table at all. Do not copy auth fields into it by habit.
- One `auth.users` row can hold several identities (email, OAuth providers). Linking rules are configured in Supabase Auth. Never link or merge app records by a client-supplied email.
- `raw_user_meta_data` is user-editable through `updateUser`. Use it for display defaults only, never for roles, tenant membership or any authorization decision. Put authorization data in tables the user cannot write, or in custom claims set server-side.
- Decide how anonymous users, email changes and deletion map to app data before writing the trigger.

## Profile synchronization

If app-specific fields require `public.profiles` (or an existing `public.users`), use a migration-backed trigger with a fixed `search_path`, idempotent conflict behavior, and only the metadata fields the application trusts.

```sql
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        display_name = excluded.display_name,
        avatar_url = excluded.avatar_url;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert or update on auth.users
for each row execute function public.handle_new_auth_user();
```

The trigger fires on update too, so profile fields follow later metadata and email changes. Adapt table and field names to the existing schema. Review every `security definer` function before shipping it. The `profiles` table itself needs explicit grants, RLS and policies in the same migration. Take those from the `supabase` skill.

## Verification

- Create, update and delete users and confirm profile lifecycle behavior.
- Replay the trigger path and confirm no duplicate profile.
- Change `raw_user_meta_data` as the user and confirm it changes no authorization outcome.
- Test session refresh and expiry in the target runtime with the checks the `supabase` skill defines.
- Test the profile table as owner, another user, and anonymous.
- Run the migration from a clean local database and regenerate types.
