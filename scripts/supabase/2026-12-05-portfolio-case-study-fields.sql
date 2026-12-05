-- Portfolio redesign: case-study fields on the table production reads.
--
-- Mirrors src/migrations/20261205_083022_add_portfolio_case_study_fields.ts
-- (Payload) so both content sources serve the same fields. Column names are
-- snake_case to match the rest of public.*; the Supabase reader maps them.
--
-- Safety: additive only. Every column is nullable (`featured` defaults to
-- false), nothing existing is altered, no row is rewritten. Safe to run while
-- the site is serving. Idempotent: safe to run twice.
--
-- Order of operations:
--   1. Run this file in the Supabase SQL editor (project the site reads).
--   2. Load the content: npx tsx scripts/content/portfolio-case-studies.mts --sql
--      prints the UPDATE/INSERT statements; review, then run them the same way.
--   3. Deploy the code.
-- The code tolerates the columns being absent, so a deploy before step 1 does
-- not take the portfolio down; it just renders without the new fields.

alter table public.portfolio
  add column if not exists slug text,
  add column if not exists industry text,
  add column if not exists client_descriptor text,
  add column if not exists client_size text,
  add column if not exists services text[],
  add column if not exists summary text,
  add column if not exists problem text,
  add column if not exists built jsonb,
  add column if not exists stack text[],
  add column if not exists results jsonb,
  add column if not exists engagement text,
  add column if not exists timeline text,
  add column if not exists team text,
  add column if not exists featured boolean default false,
  add column if not exists sort_order integer;

-- Detail URLs move from /portfolio/<id>/ to /portfolio/<slug>/; the page
-- 301-redirects numeric URLs to the slug, so the slug must be unique.
create unique index if not exists portfolio_slug_key
  on public.portfolio (slug)
  where slug is not null;

-- Only the three service values the site filters by.
alter table public.portfolio
  drop constraint if exists portfolio_services_valid;
alter table public.portfolio
  add constraint portfolio_services_valid
  check (services is null or services <@ array['custom-software', 'staffing', 'ai-enablement']::text[]);
