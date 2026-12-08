import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres';

/**
 * Adds the case-study fields behind the portfolio redesign: industry, client
 * descriptor and size, services, summary, problem, what we built, stack,
 * results, engagement, timeline, team, featured and sort order.
 *
 * Generated with `npm run migrate:create` against a throwaway local database,
 * then edited only to trim the unused `payload`/`req` parameters, which
 * `noUnusedParameters` turns into build errors (same edit as earlier
 * migrations).
 *
 * Safety: `up` creates four new tables and one enum type, and adds ten
 * nullable columns to `portfolio` (`featured` defaults to false). No existing
 * column is changed, no row is read or rewritten, so it is safe to run while
 * the site is serving.
 *
 * `down` drops those tables and columns and destroys any case-study content
 * editors have written. Do not run it to "reset" anything.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_portfolio_services" AS ENUM('custom-software', 'staffing', 'ai-enablement');
  CREATE TABLE "payload"."portfolio_services" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "payload"."enum_portfolio_services",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."portfolio_built" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."portfolio_results" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."portfolio_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "payload"."portfolio" ADD COLUMN "industry" varchar;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "client_descriptor" varchar;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "client_size" varchar;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "summary" varchar;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "problem" varchar;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "engagement" varchar;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "timeline" varchar;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "team" varchar;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "featured" boolean DEFAULT false;
  ALTER TABLE "payload"."portfolio" ADD COLUMN "sort_order" numeric;
  ALTER TABLE "payload"."portfolio_services" ADD CONSTRAINT "portfolio_services_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."portfolio_built" ADD CONSTRAINT "portfolio_built_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."portfolio_results" ADD CONSTRAINT "portfolio_results_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."portfolio_texts" ADD CONSTRAINT "portfolio_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."portfolio"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "portfolio_services_order_idx" ON "payload"."portfolio_services" USING btree ("order");
  CREATE INDEX "portfolio_services_parent_idx" ON "payload"."portfolio_services" USING btree ("parent_id");
  CREATE INDEX "portfolio_built_order_idx" ON "payload"."portfolio_built" USING btree ("_order");
  CREATE INDEX "portfolio_built_parent_id_idx" ON "payload"."portfolio_built" USING btree ("_parent_id");
  CREATE INDEX "portfolio_results_order_idx" ON "payload"."portfolio_results" USING btree ("_order");
  CREATE INDEX "portfolio_results_parent_id_idx" ON "payload"."portfolio_results" USING btree ("_parent_id");
  CREATE INDEX "portfolio_texts_order_parent" ON "payload"."portfolio_texts" USING btree ("order","parent_id");`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."portfolio_services" CASCADE;
  DROP TABLE "payload"."portfolio_built" CASCADE;
  DROP TABLE "payload"."portfolio_results" CASCADE;
  DROP TABLE "payload"."portfolio_texts" CASCADE;
  ALTER TABLE "payload"."portfolio" DROP COLUMN "industry";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "client_descriptor";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "client_size";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "summary";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "problem";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "engagement";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "timeline";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "team";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "featured";
  ALTER TABLE "payload"."portfolio" DROP COLUMN "sort_order";
  DROP TYPE "payload"."enum_portfolio_services";`);
}
