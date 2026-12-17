import type { CollectionConfig } from 'payload';

import { roleAccess } from '../access/collectionAccess';
import { purgeOnDetailChange } from '../lib/payload/purgeBlogCache';

/**
 * Maps production `public.categories` (1 row).
 * Only 1 category exists and 5 of 7 blog posts have none assigned — worth
 * tidying during migration rather than carrying the gap forward.
 */
export const Categories: CollectionConfig = {
  slug: 'categories',
  access: roleAccess('categories'),
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'Content',
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 100 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      maxLength: 100,
    },
    { name: 'description', type: 'textarea' },
  ],
  hooks: {
    afterChange: [purgeOnDetailChange],
  },
};

export default Categories;
