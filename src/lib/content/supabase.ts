import type { ContentReader } from './index';
import { portfolioFields, sortPortfolio } from './portfolio';
import type { BlogType, DBOffer, IPortfolio, Job } from '../../types';
import supabaseClient from '../../utils/client';

/**
 * The reader the site uses today.
 *
 * These are the queries that were inline in each page's `getServerSideProps`,
 * moved verbatim — same filters, same ordering, same columns. Nothing here is
 * an improvement on what shipped, on purpose: this side of the seam is the
 * control the Payload side is measured against, so any behaviour change here
 * would corrupt the comparison.
 */

/** PostgREST's "no rows returned from .single()". A miss, not a failure. */
const NO_ROWS = 'PGRST116';

/** Postgres "column does not exist". */
const UNDEFINED_COLUMN = '42703';

const fail = (context: string, message: string): never => {
  throw new Error(`${context}: ${message}`);
};

/** public.portfolio is snake_case; the page types are camelCase. */
const toPortfolio = (
  row: Record<string, unknown>,
  withBody: boolean
): IPortfolio => ({
  id: Number(row.id),
  title: (row.title as string) ?? null,
  descp: withBody ? (row.descp as string) ?? null : null,
  image: (row.image as IPortfolio['image']) ?? null,
  active: row.active !== false,
  ...portfolioFields({
    slug: row.slug,
    industry: row.industry,
    services: row.services,
    clientDescriptor: row.client_descriptor,
    clientSize: row.client_size,
    summary: row.summary,
    problem: row.problem,
    built: row.built,
    stack: row.stack,
    results: row.results,
    engagement: row.engagement,
    timeline: row.timeline,
    team: row.team,
    featured: row.featured,
    sortOrder: row.sort_order,
  }),
});

export const supabaseReader: ContentReader = {
  async listBlogs() {
    const { data, error } = await supabaseClient
      .from('blogs')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) fail('listBlogs', error.message);
    return (data ?? []) as BlogType[];
  },

  async getBlogWithFeatured(slug, includeDrafts = false) {
    let query = supabaseClient
      .from('blogs')
      .select('*,author(*), categories(*)')
      .filter('slug', 'eq', slug);

    if (!includeDrafts) query = query.eq('status', 'published');

    const { data, error } = await query.single();

    if (error) {
      // Read the message before the narrowing below: `.single()` types `error`
      // as a discriminated union, and the NO_ROWS comparison narrows it to
      // `never` on the remaining branch.
      const { message } = error;
      if (error.code === NO_ROWS || !data) return null;
      fail('getBlogWithFeatured', message);
    }
    if (!data) return null;

    const blog = data as BlogType;
    const ids = blog.featured_blogs ?? [];
    if (!ids.length) return { blog, featured: [] };

    const related = await supabaseClient
      .from('blogs')
      .select('*')
      .in('id', ids)
      .eq('status', 'published')
      .order('created_at', { ascending: false });
    if (related.error) fail('getBlogWithFeatured', related.error.message);
    return { blog, featured: (related.data ?? []) as BlogType[] };
  },

  async listJobs() {
    const { data, error } = await supabaseClient
      .from('jobs')
      .select('*')
      .filter('visibility', 'eq', true);

    if (error) fail('listJobs', error.message);
    return (data ?? []) as Job[];
  },

  async getJobByRef(ref) {
    // The live routes are /career/<numeric id>/. Slugs exist in Payload but no
    // job has ever been served by one, so a non-numeric ref cannot match here.
    if (!/^\d+$/.test(ref)) return null;

    const { data, error } = await supabaseClient
      .from('jobs')
      .select('*')
      .filter('id', 'eq', ref);

    if (error) fail('getJobByRef', error.message);
    const job = (data ?? [])[0] as (Job & { visibility?: boolean }) | undefined;
    if (!job) return null;
    // Hidden postings 404 rather than render: they are unlisted, not merely
    // unlinked, and a live URL for a closed role is worse than a 404.
    if (job.visibility === false) return null;
    return job;
  },

  /**
   * `select('*')` rather than a column list: the case-study columns only exist
   * once scripts/supabase/2026-12-05-portfolio-case-study-fields.sql has run,
   * and naming them before then would fail the whole query. With `*` a deploy
   * that lands first still renders the portfolio, just without the new fields.
   */
  async listPortfolio() {
    const { data, error } = await supabaseClient
      .from('portfolio')
      .select('*')
      .order('id', { ascending: false });

    if (error) fail('listPortfolio', error.message);
    return sortPortfolio(
      ((data ?? []) as Record<string, unknown>[]).map((row) =>
        toPortfolio(row, false)
      )
    );
  },

  async getPortfolioByRef(ref) {
    const numeric = /^\d+$/.test(ref);
    const query = supabaseClient.from('portfolio').select('*');
    const { data, error } = await (numeric
      ? query.filter('id', 'eq', ref)
      : query.filter('slug', 'eq', ref)
    ).limit(1);

    if (error) {
      // 42703: no `slug` column yet (migration not run), so no slug can match.
      if (error.code === NO_ROWS || error.code === UNDEFINED_COLUMN)
        return null;
      fail('getPortfolioByRef', error.message);
    }
    const row = (data ?? [])[0] as Record<string, unknown> | undefined;
    return row ? toPortfolio(row, true) : null;
  },

  async listOffers() {
    const { data, error } = await supabaseClient.from('offers').select();
    if (error) fail('listOffers', error.message);
    return (data ?? []) as DBOffer[];
  },
};
