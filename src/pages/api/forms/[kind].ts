import type { NextApiRequest, NextApiResponse } from 'next';

import {
  clientIp,
  isEmail,
  rateLimited,
  str,
  verifyCaptcha,
} from '../../../lib/api/formGuards';
import {
  createEnquiry,
  createOfferApplication,
  createPopupSubmission,
  selectOffer,
  type WriteResult,
} from '../../../lib/content/writes';

/**
 * The single door every public form now writes through.
 *
 * Before this, all four forms inserted into Supabase from the browser using the
 * anon key. Three things followed from that, and all three are fixed by moving
 * the write here:
 *
 *  1. The anon key had to be public and RLS had to be `FOR ALL TO public`, so
 *     anyone holding it could read and delete every row in every table. The
 *     site literally could not work otherwise.
 *  2. The popup's reCAPTCHA was decorative. The token was checked for existence
 *     in the browser and never sent anywhere, so a bot that skipped the UI and
 *     posted straight to PostgREST was entirely unaffected. It is verified with
 *     Google here, server-side, where the result cannot be skipped.
 *  3. Nothing was rate-limited or validated beyond what the form itself did.
 *
 * Job applications used to be one of the kinds here and now have their own
 * route at `/api/careers/apply`. A CV arrives as multipart/form-data, which
 * this handler cannot read — it runs with Next's JSON body parser — and more
 * importantly an application is only valid *with* a CV, which is a rule this
 * generic dispatcher has no good place to enforce.
 *
 * Deliberately not doing:
 *  - Turning this into a general write proxy. It accepts four known shapes and
 *    rejects everything else; a generic endpoint would just be the anon key
 *    again with extra steps.
 *  - Returning database errors to the caller. A submitter gets "we could not
 *    save this"; the detail goes to the server log.
 */

type Kind = 'enquiry' | 'offer' | 'offer-select' | 'popup';

const KINDS: Kind[] = ['enquiry', 'offer', 'offer-select', 'popup'];

/** Kinds whose form renders a reCAPTCHA today, and must therefore pass one. */
const CAPTCHA_REQUIRED: Kind[] = ['popup'];

// ---------------------------------------------------------------------------

const handlers: Record<
  Kind,
  (body: Record<string, unknown>) => Promise<WriteResult>
> = {
  async enquiry(body) {
    const fullname = str(body.fullname, 200);
    const subject = str(body.subject, 300);
    if (!fullname || !isEmail(body.email) || !subject) {
      return {
        success: false,
        msgText: 'Name, a valid email and subject are required.',
        status: 400,
      };
    }
    return createEnquiry({
      fullname,
      email: (body.email as string).trim(),
      contact: str(body.contact, 50),
      subject,
      message: str(body.message, 5000),
    });
  },

  async offer(body) {
    const name = str(body.name, 200);
    const mobile = str(body.mobile, 50);
    if (!name || !isEmail(body.email) || !mobile) {
      return {
        success: false,
        msgText: 'Name, a valid email and mobile are required.',
        status: 400,
      };
    }
    return createOfferApplication({
      name,
      email: (body.email as string).trim(),
      mobile,
      company_name: str(body.company_name, 200),
    });
  },

  async 'offer-select'(body) {
    const id = Number(body.id);
    const name = str(body.name, 200);
    const mobile = str(body.mobile, 50);
    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !name ||
      !isEmail(body.email) ||
      !mobile
    ) {
      return {
        success: false,
        msgText: 'A valid application and offer are required.',
        status: 400,
      };
    }
    return selectOffer(id, {
      id,
      name,
      email: (body.email as string).trim(),
      mobile,
      offer_id: typeof body.offer_id === 'number' ? body.offer_id : undefined,
    });
  },

  async popup(body) {
    const name = str(body.name, 200);
    const service = str(body.service, 200);
    if (!name || !isEmail(body.email) || !service) {
      return {
        success: false,
        msgText: 'Name, a valid email and service are required.',
        status: 400,
      };
    }
    return createPopupSubmission({
      name,
      email: (body.email as string).trim(),
      service,
      phone: str(body.phone, 50),
      country: str(body.country, 100),
    });
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res
      .status(405)
      .json({ success: false, msgText: 'Method not allowed.' });
  }

  const kind = String(req.query.kind ?? '') as Kind;
  if (!KINDS.includes(kind)) {
    return res.status(404).json({ success: false, msgText: 'Unknown form.' });
  }

  if (rateLimited(clientIp(req))) {
    return res
      .status(429)
      .json({
        success: false,
        msgText: 'Too many submissions. Please wait a moment.',
      });
  }

  const body = (
    typeof req.body === 'object' && req.body !== null ? req.body : {}
  ) as Record<string, unknown>;

  // Honeypot. NOTE: no form renders this field yet, so today this catches
  // nothing — it is here so that adding a hidden `company_website` input to a
  // form is the whole change, with no server work. Answered with a success so a
  // bot learns nothing from the response.
  if (str(body.company_website)) {
    return res
      .status(200)
      .json({ success: true, msgText: 'Created!', status: 201 });
  }

  // A token is verified whenever one is sent, even for the forms that do not yet
  // render the widget — so adding it to another form needs no change here.
  const needsCaptcha =
    CAPTCHA_REQUIRED.includes(kind) || body.captchaToken !== undefined;
  if (needsCaptcha && !(await verifyCaptcha(body.captchaToken))) {
    return res
      .status(400)
      .json({
        success: false,
        msgText: 'Captcha verification failed. Please try again.',
      });
  }

  try {
    const result = await handlers[kind](body);
    return res.status(result.success ? 201 : result.status).json(result);
  } catch (error) {
    // The submitter gets nothing useful out of a database error, and a raw
    // PostgREST message is exactly the sort of thing that used to end up
    // rendered on a page.
    console.error(`[forms] ${kind} failed`, error);
    return res
      .status(500)
      .json({
        success: false,
        msgText: 'We could not save that. Please try again.',
      });
  }
}
