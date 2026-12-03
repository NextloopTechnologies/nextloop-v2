import type { PayloadRequest } from 'payload';

import { contentSource } from './index';
import type { EnquiryType, OfferApplicationType } from '../../types';

/**
 * The write half of the content seam.
 *
 * Every one of these previously ran **in the browser**, inserting straight into
 * Supabase with the anon key. That is why the anon key had to be public, and
 * why RLS being `FOR ALL TO public USING (true)` was load-bearing rather than
 * an oversight: the site could not function without it. It also meant the popup
 * form's reCAPTCHA was decorative — the token was checked client-side and never
 * sent anywhere, so anything that skipped the UI and posted directly was
 * unaffected by it.
 *
 * These now run server-side only, behind `/api/forms/[kind]`, and follow the
 * same `CONTENT_SOURCE` flag as the reads so one switch moves the whole site.
 *
 * Return shape is deliberately unchanged (`{ success, msgText, status }`) so
 * the components calling them did not have to be rewritten around a new
 * contract at the same time as everything else.
 */

export interface WriteResult {
  success: boolean;
  msgText: string;
  status: number;
  data?: unknown;
}

const ok = (data?: unknown): WriteResult => ({
  success: true,
  msgText: 'Created!',
  status: 201,
  data,
});

const failed = (msgText = 'Failed to create!'): WriteResult => ({
  success: false,
  msgText,
  status: 500,
});

/**
 * Server-only. Importing the Supabase client here would be harmless, but
 * importing Payload's config is not — it drags the admin dependency tree into
 * whatever bundle references it, so both readers stay behind a dynamic import.
 */
const supabase = async () => (await import('../../utils/client')).default;

const payloadClient = async () => {
  const [{ getPayload }, config] = await Promise.all([
    import('payload'),
    import('@payload-config').then((m) => m.default),
  ]);
  return getPayload({ config });
};

// ---------------------------------------------------------------------------
// Enquiries — the contact form
// ---------------------------------------------------------------------------

export const createEnquiry = async (
  values: EnquiryType
): Promise<WriteResult> => {
  if (contentSource === 'payload') {
    const payload = await payloadClient();
    const doc = await payload.create({
      collection: 'enquiries',
      data: {
        fullname: values.fullname,
        email: values.email,
        contact: values.contact,
        subject: values.subject,
        message: values.message,
      },
    });
    return ok({ id: doc.id });
  }

  const client = await supabase();
  const { error } = await client.from('enquiry').insert(values);
  return error ? failed() : ok();
};

// ---------------------------------------------------------------------------
// Applied jobs — the careers form
// ---------------------------------------------------------------------------

/** A CV as it arrives from the careers endpoint, already validated there. */
export interface ResumeUpload {
  data: Buffer;
  name: string;
  mimetype: string;
  size: number;
}

export interface ApplicationInput {
  job_id: number | null;
  fullname: string;
  email: string;
  phone: string;
  cover_letter?: string;
  github_url?: string;
  linkedin_url?: string;
  experience?: string;
}

/**
 * Creates an application **and** its CV, or neither.
 *
 * The previous version took a `resume_url` string pointing at a file someone
 * else had already uploaded to an external host, and stored it in
 * `legacyResumeUrl`. Two things were wrong with that, and both cost real data:
 *
 *  1. The upload happened in the browser against a host this app does not
 *     control. When that host stopped answering on 2026-08-20 the failure was
 *     invisible here — an application simply arrived with `resume_url: ''` —
 *     and 594 candidates were told "Thankyou for applying!" while HR received
 *     no CV. A URL supplied by the client is not evidence that a file exists.
 *  2. The URL *was* the credential. Anyone holding it could read the CV, and
 *     there was no way to revoke one.
 *
 * So the file now arrives as bytes and is written through the `resumes`
 * collection, where reads are access-controlled and proxied through Payload's
 * own file route. `resume` carries it rather than `legacyResumeUrl`, which
 * stays for the migrated rows only.
 *
 * If the application insert fails after the CV is stored, the CV is deleted
 * again: an orphaned `resumes` row is a candidate's document held with nothing
 * attaching it to a person or a role, which is worse than losing the upload.
 */
export const createApplication = async (
  values: ApplicationInput,
  resume: ResumeUpload
): Promise<WriteResult> => {
  if (contentSource !== 'payload') {
    // The Supabase path stored a URL from the old external host, which is the
    // arrangement this function exists to replace. Rather than silently drop
    // the CV again, refuse — CONTENT_SOURCE has been 'payload' in every
    // environment since the cutover.
    console.error(
      "[careers] CONTENT_SOURCE is not 'payload'; CV uploads need the resumes collection."
    );
    return failed('Applications are temporarily unavailable.');
  }

  const payload = await payloadClient();

  /**
   * Both writes go in one transaction, because the `catch` below cannot be
   * relied on to clean up.
   *
   * The first version stored the CV, then inserted the application, and deleted
   * the CV again if the insert threw. That holds for an *exception*. It does not
   * hold when the process is killed — and on 2026-12-02 that is exactly what
   * started happening: the function exceeded its time limit between the two
   * creates, so the `resumes` row was already committed, the application was
   * never written, and no catch block ever ran. Eleven candidates' CVs ended up
   * held with no application attached, and because the form showed an error
   * several of them submitted again, leaving two or three copies each.
   *
   * Inside a transaction the same kill leaves nothing behind: nothing is
   * committed, and Postgres discards the work when the connection drops.
   */
  const transactionID = (await payload.db.beginTransaction()) ?? null;
  const req = (transactionID ? { transactionID } : undefined) as
    | PayloadRequest
    | undefined;

  // Only needed when the adapter gave us no transaction, where the original
  // compensating delete is still the best available cleanup.
  let resumeId: number | string | null = null;

  try {
    const resumeDoc = await payload.create({
      collection: 'resumes',
      // The careers form is anonymous by design, and `resumes.create` is HR-only
      // so that nobody can POST at /payload-api/resumes directly. This is the
      // server-side path that rule is written to allow through.
      overrideAccess: true,
      data: { candidateName: values.fullname },
      file: resume,
      req,
    });
    resumeId = resumeDoc.id;

    const doc = await payload.create({
      collection: 'applied-jobs',
      overrideAccess: true,
      data: {
        fullname: values.fullname,
        email: values.email,
        phone: values.phone,
        ...(values.job_id ? { job: values.job_id } : {}),
        experience: values.experience || '0-1',
        linkedinUrl: values.linkedin_url,
        githubUrl: values.github_url,
        coverLetter: values.cover_letter,
        resume: resumeDoc.id,
      },
      req,
    });

    if (transactionID) await payload.db.commitTransaction(transactionID);
    return ok({ id: doc.id });
  } catch (error) {
    if (transactionID) {
      try {
        await payload.db.rollbackTransaction(transactionID);
      } catch (rollbackError) {
        console.error('[careers] failed to roll back', rollbackError);
      }
    } else if (resumeId !== null) {
      try {
        await payload.delete({
          collection: 'resumes',
          id: resumeId,
          overrideAccess: true,
        });
      } catch (cleanupError) {
        // Logged, not thrown: the caller needs the original failure, and a CV
        // left behind is a tidying problem rather than a lost application.
        console.error('[careers] failed to remove orphaned CV', cleanupError);
      }
    }
    throw error;
  }
};

// ---------------------------------------------------------------------------
// Offer applications — created on /get-offer/, updated on /specialoffers/
// ---------------------------------------------------------------------------

export const createOfferApplication = async (
  values: OfferApplicationType
): Promise<WriteResult> => {
  if (contentSource === 'payload') {
    const payload = await payloadClient();
    const doc = await payload.create({
      collection: 'offer-applications',
      data: {
        name: values.name,
        email: values.email,
        mobile: values.mobile,
        companyName: values.company_name,
        ...(values.offer_id ? { offer: values.offer_id } : {}),
      },
    });
    // The client round-trips this id back when the visitor picks an offer.
    return ok([{ id: doc.id }]);
  }

  const client = await supabase();
  const { error, data } = await client
    .from('offer_applications')
    .insert(values)
    .select();
  return error ? failed() : ok(data);
};

export const selectOffer = async (
  id: number,
  values: OfferApplicationType
): Promise<WriteResult> => {
  if (contentSource === 'payload') {
    const payload = await payloadClient();
    const doc = await payload.update({
      collection: 'offer-applications',
      id,
      data: {
        name: values.name,
        email: values.email,
        mobile: values.mobile,
        ...(values.offer_id ? { offer: values.offer_id } : {}),
      },
    });
    return ok([{ id: doc.id }]);
  }

  const client = await supabase();
  const { error, data } = await client
    .from('offer_applications')
    .update(values)
    .eq('id', id)
    .select();
  return error ? failed() : ok(data);
};

// ---------------------------------------------------------------------------
// Popup submissions
// ---------------------------------------------------------------------------

export interface PopupSubmission {
  name: string;
  email: string;
  service: string;
  phone?: string;
  country?: string;
}

export const createPopupSubmission = async (
  values: PopupSubmission
): Promise<WriteResult> => {
  if (contentSource === 'payload') {
    const payload = await payloadClient();
    const doc = await payload.create({
      collection: 'popup-submissions',
      data: {
        name: values.name,
        email: values.email,
        service: values.service,
        phone: values.phone,
        country: values.country,
      },
    });
    return ok({ id: doc.id });
  }

  const client = await supabase();
  const { error } = await client.from('popup_form').insert([values]);
  return error ? failed() : ok();
};
