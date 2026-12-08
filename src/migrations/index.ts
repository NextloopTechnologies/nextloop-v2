import * as migration_20260910_105541_initial from './20260910_105541_initial';
import * as migration_20260922_113625_add_user_roles from './20260922_113625_add_user_roles';
import * as migration_20261112_114534_add_blog_published_at from './20261112_114534_add_blog_published_at';
import * as migration_20261117_112832_add_blog_faqs from './20261117_112832_add_blog_faqs';
import * as migration_20261205_083022_add_portfolio_case_study_fields from './20261205_083022_add_portfolio_case_study_fields';

export const migrations = [
  {
    up: migration_20260910_105541_initial.up,
    down: migration_20260910_105541_initial.down,
    name: '20260910_105541_initial',
  },
  {
    up: migration_20260922_113625_add_user_roles.up,
    down: migration_20260922_113625_add_user_roles.down,
    name: '20260922_113625_add_user_roles',
  },
  {
    up: migration_20261112_114534_add_blog_published_at.up,
    down: migration_20261112_114534_add_blog_published_at.down,
    name: '20261112_114534_add_blog_published_at',
  },
  {
    up: migration_20261117_112832_add_blog_faqs.up,
    down: migration_20261117_112832_add_blog_faqs.down,
    name: '20261117_112832_add_blog_faqs',
  },
  {
    up: migration_20261205_083022_add_portfolio_case_study_fields.up,
    down: migration_20261205_083022_add_portfolio_case_study_fields.down,
    name: '20261205_083022_add_portfolio_case_study_fields',
  },
];
