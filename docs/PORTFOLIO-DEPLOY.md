# Portfolio redesign: going live

The redesigned `/portfolio/` and case-study pages need two things in the live
Payload database (project `vrcqizwqejxhrcgbugyk`) that it does not have yet:

1. The schema migration `20261205_083022_add_portfolio_case_study_fields`
   (additive: new columns and tables, nothing dropped).
2. The anonymized case-study content from
   `scripts/content/portfolio-case-studies.mts`. This rewrites the four old,
   client-named entries (titles, text, and clears their thumbnails, which show
   client names) and adds the two new case studies.

`vercel-build` runs `payload migrate` on every deploy, so step 1 happens
on its own. The order still matters: if the new code went live before the
content, the new design would show the old client-named entries. So load the
content first, and deploy straight after.

## Steps

Run from the repo root with `.env.local` pointing at the live database.

1. **Back up the portfolio tables** (keep the file somewhere safe; first load
   `DATABASE_URI_DIRECT` from `.env.local` into the shell):

   ```bash
   pg_dump "$DATABASE_URI_DIRECT" --schema=payload --table='payload.portfolio*' --data-only > portfolio-backup.sql
   ```

2. **Apply the migration** (the deploy would do this anyway; doing it now lets
   the content load first):

   ```bash
   npm run migrate:status
   npm run migrate
   ```

   The Payload CLI reads `.env.local`. Status should list only
   `20261205_083022_add_portfolio_case_study_fields` as pending.

3. **Dry-run the content**, read the list it prints, then apply:

   ```bash
   npx tsx --env-file=.env.local scripts/content/portfolio-case-studies.mts --payload
   npx tsx --env-file=.env.local scripts/content/portfolio-case-studies.mts --payload --apply --remote-database
   ```

   The apply also uploads the anonymized screenshots in
   `scripts/content/portfolio-screenshots/` to the media library (ImageKit, so
   `.env.local` needs the `IK_*` keys) and attaches them. The dry run lists them
   as "would upload".

   From here until the deploy finishes, the old live page shows anonymized
   titles, with screenshots only where one has been supplied. That is the
   intended direction of travel.

4. **Deploy the code** (merge to the production branch).

5. **Check** `/portfolio/`, two case studies, `?service=ai-enablement`, an old
   numeric link such as `/portfolio/5/` (should redirect), and a Book a call
   click (opens Calendly in a new tab).

## Notes

- Production must read Payload (`CONTENT_SOURCE=payload`). If it reads the
  front-end Supabase project instead, run
  `scripts/supabase/2026-12-05-portfolio-case-study-fields.sql`, then the SQL
  from `portfolio-case-studies.mts --sql`, in that project's SQL editor before
  deploying.
- Screenshots: all six case studies have one (the school platform and the
  brewing app also have a mobile screen for the phone frame). The brewing and
  event screens show the product name, by the owner's choice.
- The content script occasionally exits while Payload starts up, before it
  prints "DRY RUN" or "APPLY" and before it writes anything. Run it again. Add each one to `portfolio-screenshots/` with a
  `screenshot` entry in the script, or upload it in the CMS.
- To roll back the content, restore the tables from `portfolio-backup.sql`.
