# Ziva Edu: database v1.2

This replaces the Bolt `supabase/` migrations. It is a fresh baseline for an
**empty** database, not an upgrade of the Supabase one.

## Set up (Docker Desktop and Node 20+)
1. Unzip into a new `ziva-edu` repository.
2. `docker compose up -d`
3. `cd apps/api`, then copy `.env.example` to `.env`
4. `npm install`
5. `npm run db:migrate`
6. `npm run db:generate`
7. Commit everything, including `package-lock.json` (never `.env`).

## Run the rule tests (on the fresh, empty database)
From the repository root (bash or Command Prompt):

    docker compose exec -T db psql -U ziva -d ziva_edu < apps/api/tests/schema.test.sql

In PowerShell:

    Get-Content apps/api/tests/schema.test.sql | docker compose exec -T db psql -U ziva -d ziva_edu

Every line should say PASS. The test data is rolled back.

## Important
- Do not apply these migrations to a Supabase `public` schema. They have no
  Row Level Security, so Supabase's data API could expose the tables.
- In the old Bolt/Supabase project, turn off public sign-ups and put no real
  data in it.
- Checks, triggers, views and partial indexes exist only in the SQL. For later
  changes use `npx prisma migrate dev --create-only` and read the SQL before
  applying it, so Prisma does not drop any of them.
