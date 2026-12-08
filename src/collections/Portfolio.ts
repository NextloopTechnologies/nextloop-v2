import type { CollectionConfig } from 'payload';

import { roleAccess } from '../access/collectionAccess';
import { seoFields } from '../fields/seo';
import { slugField } from '../fields/slug';

/**
 * Service lines a visitor can filter the portfolio by. The values are stored,
 * so renaming a label is safe but changing a value needs a data update.
 * Kept in step with `PORTFOLIO_SERVICES` in src/types/index.ts.
 */
export const PORTFOLIO_SERVICE_OPTIONS = [
  { label: 'Custom Software', value: 'custom-software' },
  { label: 'Staffing', value: 'staffing' },
  { label: 'AI Enablement', value: 'ai-enablement' },
];

const CONFIDENTIAL =
  'Client names are confidential: never enter a client name, product name, logo, domain, founder or city that identifies the client.';

/**
 * Maps production `public.portfolio`.
 * `image` is jsonb[] but only `[0]` is ever rendered; kept as hasMany so no
 * existing data is dropped during migration.
 *
 * The case-study fields (client, industry, services, problem, what we built,
 * stack, results) were added for the portfolio redesign. Supabase gets the same
 * columns from scripts/supabase/2026-12-05-portfolio-case-study-fields.sql, so
 * both content sources can serve them.
 */
export const Portfolio: CollectionConfig = {
  slug: 'portfolio',
  access: roleAccess('portfolio'),
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'industry', 'featured', 'active', 'updatedAt'],
    group: 'Content',
    description: CONFIDENTIAL,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        description:
          'Describe what was built, not who it was for, e.g. "Event operations platform".',
      },
    },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'industry',
          type: 'text',
          admin: { description: 'e.g. "Legal technology".', width: '50%' },
        },
        {
          name: 'services',
          type: 'select',
          hasMany: true,
          options: PORTFOLIO_SERVICE_OPTIONS,
          admin: {
            description: 'Drives the service filter on /portfolio/.',
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'clientDescriptor',
          type: 'text',
          label: 'Client',
          admin: {
            description:
              'Industry and region only, e.g. "An Indian legal-AI company".',
            width: '50%',
          },
        },
        {
          name: 'clientSize',
          type: 'text',
          admin: {
            description:
              'e.g. "Seed-stage startup" or "200-person company". Leave "TODO" if unknown.',
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      maxLength: 220,
      admin: { description: 'One or two sentences shown on the project card.' },
    },
    {
      name: 'problem',
      type: 'textarea',
      admin: { description: 'The business problem, in plain language.' },
    },
    {
      name: 'built',
      type: 'array',
      label: 'What we built',
      labels: { singular: 'Item', plural: 'Items' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
      ],
    },
    {
      name: 'stack',
      type: 'text',
      hasMany: true,
      admin: { description: 'One technology per entry.' },
    },
    {
      name: 'results',
      type: 'array',
      labels: { singular: 'Result', plural: 'Results' },
      admin: {
        description:
          'Only numbers from the delivery record. If a number is missing, set the value to "TODO" and describe what is needed.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'value',
              type: 'text',
              required: true,
              admin: { description: 'e.g. "40%" or "22 weeks".', width: '30%' },
            },
            {
              name: 'label',
              type: 'text',
              required: true,
              admin: { width: '70%' },
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'engagement', type: 'text', admin: { width: '33%' } },
        { name: 'timeline', type: 'text', admin: { width: '33%' } },
        { name: 'team', type: 'text', admin: { width: '34%' } },
      ],
    },
    {
      name: 'descp',
      type: 'richText',
      label: 'How we approached it',
      admin: {
        description: `Technical approach and challenges, shown on the case study page. ${CONFIDENTIAL}`,
      },
    },
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Featured projects lead the portfolio page.',
      },
    },
    {
      name: 'sortOrder',
      type: 'number',
      admin: {
        position: 'sidebar',
        description:
          'Lower numbers show first. Blank sorts after numbered entries.',
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Unchecked hides it from the public site.',
      },
    },
    seoFields(),
  ],
};

export default Portfolio;
