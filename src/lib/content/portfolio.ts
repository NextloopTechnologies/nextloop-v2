import {
  type IPortfolio,
  type IPortfolioItem,
  type IPortfolioResult,
  PORTFOLIO_SERVICES,
  type PortfolioService,
} from '../../types';

/**
 * Shared by both readers so a portfolio entry looks the same whichever store
 * served it. Supabase and Payload disagree on casing and on how lists come
 * back; the readers translate, and this file decides the defaults and order.
 */

const text = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() ? v.trim() : null;

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(text).filter((s): s is string => !!s) : [];

const pairs = <K extends string>(v: unknown, a: K, b: K) =>
  (Array.isArray(v) ? v : [])
    .map((row) => {
      const r = (row ?? {}) as Record<string, unknown>;
      const x = text(r[a]);
      const y = text(r[b]);
      return x && y ? ({ [a]: x, [b]: y } as Record<K, string>) : null;
    })
    .filter((r): r is Record<K, string> => !!r);

export const isPortfolioService = (v: unknown): v is PortfolioService =>
  typeof v === 'string' && v in PORTFOLIO_SERVICES;

/** Raw case-study fields, already in camelCase. */
export type PortfolioFields = {
  slug?: unknown;
  industry?: unknown;
  services?: unknown;
  clientDescriptor?: unknown;
  clientSize?: unknown;
  summary?: unknown;
  problem?: unknown;
  built?: unknown;
  stack?: unknown;
  results?: unknown;
  engagement?: unknown;
  timeline?: unknown;
  team?: unknown;
  featured?: unknown;
  sortOrder?: unknown;
};

export const portfolioFields = (f: PortfolioFields) => ({
  slug: text(f.slug),
  industry: text(f.industry),
  services: (Array.isArray(f.services) ? f.services : []).filter(
    isPortfolioService
  ),
  clientDescriptor: text(f.clientDescriptor),
  clientSize: text(f.clientSize),
  summary: text(f.summary),
  problem: text(f.problem),
  built: pairs(f.built, 'title', 'body') as unknown as IPortfolioItem[],
  stack: strings(f.stack),
  results: pairs(f.results, 'value', 'label') as unknown as IPortfolioResult[],
  engagement: text(f.engagement),
  timeline: text(f.timeline),
  team: text(f.team),
  featured: f.featured === true,
  sortOrder:
    typeof f.sortOrder === 'number'
      ? f.sortOrder
      : typeof f.sortOrder === 'string' &&
        f.sortOrder.trim() !== '' &&
        !Number.isNaN(Number(f.sortOrder))
      ? Number(f.sortOrder)
      : null,
});

/** Editor-set order first (blank sorts last), then newest first. */
export const sortPortfolio = (rows: IPortfolio[]): IPortfolio[] =>
  [...rows].sort((a, b) => {
    const ao = a.sortOrder ?? Number.POSITIVE_INFINITY;
    const bo = b.sortOrder ?? Number.POSITIVE_INFINITY;
    return ao === bo ? b.id - a.id : ao - bo;
  });

/** Detail URL: the slug once there is one, the numeric id before. */
export const portfolioPath = (p: Pick<IPortfolio, 'id' | 'slug'>) =>
  `/portfolio/${p.slug || p.id}/`;

/** A value still waiting for a real number. Renders as a marked placeholder. */
export const isTodo = (v: string | null | undefined) =>
  !!v && /^TODO\b/i.test(v.trim());
