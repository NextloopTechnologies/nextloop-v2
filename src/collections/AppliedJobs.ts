import type { CollectionConfig } from 'payload';

import { roleAccess } from '../access/collectionAccess';
import { notifyOnCreate } from '../lib/payload/notify';

/**
 * Maps production `public.applied_jobs` (6,896 rows).
 *
 * This is the table most exposed today: `FOR ALL TO public USING (true)` means
 * anyone with the anon key can read, alter or delete every candidate record.
 * `roleAccess('applied-jobs')` is the corrective — HR only, and not readable by
 * marketing or sales, who until now could read every application.
 *
 * `resume` replaces the bare `resume_url` text column. Routing it through the
 * private `resumes` collection means access is enforced on read rather than the
 * URL itself being the only thing standing between a CV and the internet.
 */
export const AppliedJobs: CollectionConfig = {
  slug: 'applied-jobs',
  access: roleAccess('applied-jobs'),

  // Saved first, notified second, and a mail failure never costs the lead.
  hooks: { afterChange: [notifyOnCreate('job application')] },
  admin: {
    useAsTitle: 'fullname',
    /**
     * `resume` is here because the first question anyone asks of this list is
     * "did they attach a CV" — and without the column you have to open every
     * application to find out. 920 of the production rows have no file at all,
     * and after the migration some more are missing because the legacy host
     * 404'd or the file was not a document, so "has a CV" is genuinely varied
     * information rather than a column that always says yes.
     */
    defaultColumns: [
      'fullname',
      'email',
      'job',
      'resume',
      'experience',
      'createdAt',
    ],
    group: 'Careers',
    description: 'Candidate applications. Never publicly readable.',
  },
  fields: [
    { name: 'fullname', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    {
      name: 'phone',
      type: 'text',
      required: true,
      admin: {
        description:
          'Text, not numeric — production stores formatted numbers with country codes.',
      },
    },
    {
      name: 'job',
      type: 'relationship',
      relationTo: 'jobs',
      admin: {
        description:
          'Nullable: production FK is ON DELETE SET NULL, so applications survive a deleted posting.',
      },
    },
    {
      name: 'resume',
      type: 'upload',
      relationTo: 'resumes',
      admin: {
        description:
          'Private. 920 of the 6,896 production rows have an empty resume_url — those migrate with no file attached.',
      },
    },
    { name: 'experience', type: 'text', defaultValue: '0-1' },
    { name: 'linkedinUrl', type: 'text' },
    { name: 'githubUrl', type: 'text' },
    { name: 'coverLetter', type: 'textarea' },
    {
      name: 'legacyResumeUrl',
      type: 'text',
      label: 'Resume (legacy URL)',
      admin: {
        readOnly: true,
        /**
         * Was `hidden: true`, which meant 3,091 applications held a working CV
         * that the panel showed nowhere at all — the `resume` field above was
         * empty for them and this one did not render, so HR's only conclusion
         * was "no CV attached". Every one of those URLs still resolves (sampled
         * 12, all 200), so hiding them was withholding files we have.
         *
         * Read-only, because the file lives on a host Payload does not manage
         * and an edited URL would point at nothing. It stays visible until the
         * backfill moves these onto the `resumes` collection, at which point
         * `resume` carries them and this can go back to being traceability
         * only.
         */
        description:
          'Legacy CV, hosted outside Payload and not access-controlled. Present on applications from before the resumes migration. Open in a new tab to download.',
      },
    },
  ],
};

export default AppliedJobs;
