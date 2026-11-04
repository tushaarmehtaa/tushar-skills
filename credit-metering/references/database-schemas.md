# Credit database variants

Read this reference after detecting the database. Implement one compatible variant and keep all balance/ledger mutations transactional.

PlanetScale is not a single engine. It offers Vitess (MySQL-compatible) and Postgres, with Neki for sharded Postgres (checked 2026-11-04: [PlanetScale Postgres](https://planetscale.com/docs/postgres), [Vitess foreign keys](https://planetscale.com/docs/vitess/foreign-key-constraints)). Detect the engine from the connection string, driver, or ORM provider before choosing a variant. A PlanetScale Postgres project uses the PostgreSQL variant; a Vitess project uses the MySQL variant.

## Contents

- [Shared invariants](#shared-invariants)
- [PostgreSQL, Supabase, and PlanetScale Postgres](#postgresql-supabase-and-planetscale-postgres)
- [Prisma](#prisma)
- [MySQL and PlanetScale Vitess](#mysql-and-planetscale-vitess)
- [MongoDB](#mongodb)
- [Verification](#verification)

## Shared invariants

- Amounts are positive integers at the operation boundary; ledger deltas carry the sign.
- Every logical operation has a unique idempotency key.
- Ledger rows are append-only and link reversals/refunds to the original operation.
- Balance and ledger update in one transaction, or balance is derived from the ledger.
- Reservation status supports pending/captured/released where concurrent or variable-cost work exists.
- Database constraints enforce the chosen no-debt/debt policy.

## PostgreSQL, Supabase, and PlanetScale Postgres

The migration is safe to re-run: every statement is guarded. `ADD CONSTRAINT` has no `IF NOT EXISTS`, so the check constraint is added inside a catalog lookup.

```sql
alter table public.users
  add column if not exists credit_balance bigint not null default 0;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'users_credit_balance_nonnegative'
      and conrelid = 'public.users'::regclass
  ) then
    alter table public.users
      add constraint users_credit_balance_nonnegative check (credit_balance >= 0);
  end if;
end $$;

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id),
  idempotency_key text not null unique,
  kind text not null check (kind in (
    'grant', 'reserve', 'capture', 'release', 'refund', 'reverse', 'expire', 'rollover'
  )),
  amount bigint not null check (amount <> 0),
  balance_after bigint not null,
  original_transaction_id uuid references public.credit_transactions(id),
  external_reference text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists credit_transactions_user_created_idx
  on public.credit_transactions (user_id, created_at desc);
create unique index if not exists credit_transactions_external_reference_idx
  on public.credit_transactions (external_reference)
  where external_reference is not null;
```

Implement a database function or application transaction that locks/conditionally updates the balance and inserts the ledger row atomically. For spend/reserve, use a conditional update such as `... where credit_balance >= amount` and confirm one affected row inside the transaction.

On sharded PlanetScale Postgres (Neki), confirm that the balance row and its ledger rows live on the same shard before relying on a single-transaction update.

Apply RLS/grants based on the real auth model. Users may read their own history; only trusted server paths should mutate financial rows.

## Prisma

Model the same fields and unique constraints in the provider-compatible Prisma schema. Use an interactive transaction for conditional balance update plus ledger insert. Raw conditional SQL may be necessary for strict atomic spend; do not implement read-then-write in separate calls. JSON defaults and UUID generation differ by database provider, so avoid copying PostgreSQL annotations into MySQL.

## MySQL and PlanetScale Vitess

Use MySQL-compatible types (`char(36)`/binary UUID choice, `json`, `datetime`) and migrations supported by the project. `gen_random_uuid()`, `jsonb`, partial indexes, and `ADD COLUMN IF NOT EXISTS` are PostgreSQL-specific. Foreign keys are supported on unsharded PlanetScale Vitess databases; verify the setting on the actual project and do not assume them on a sharded keyspace. Preserve idempotency with unique indexes and use a transaction or single conditional update supported by the database.

## MongoDB

Store balance on the user/account document and ledger in a separate collection with unique indexes on `idempotencyKey` and optional `externalReference`. Use a replica-set transaction for balance+ledger atomicity, or a rigorously designed single-document ledger/balance model. A transaction schema alone is insufficient.

## Verification

- Concurrent spends cannot cross the permitted balance boundary.
- Replaying an idempotency key returns the original result without another delta.
- Ledger and cached balances reconcile after grants, capture/release, and refund.
- Mutation attempts from ordinary client credentials are denied.
- Migration applies from a clean database, upgrades an existing fixture safely, and runs a second time without error.
