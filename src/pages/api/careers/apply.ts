import type { NextApiRequest, NextApiResponse } from 'next';

import {
  clientIp,
  isEmail,
  rateLimited,
  str,
  verifyCaptcha,
} from '../../../lib/api/formGuards';
import { createApplication } from '../../../lib/content/writes';

/**
 * The careers form's endpoint. One request carries the candidate's details and
 * their CV, and either both are stored or neither is.
 *
 * Why this is not another `kind` in `/api/forms/[kind]`:
 *
 *  - A CV arrives as multipart/form-data. That handler runs with Next's JSON
 *    body parser, and turning it off there would change every other form.
 *  - An application without a CV is not a valid application. That is a rule
 *    worth enforcing on the server, where it cannot be skipped by posting
 *    directly, and a generic dispatcher is the wrong place for a rule that
 *    applies to exactly one shape.
 *
 * What this replaces: the browser used to POST the file to
 * `${NEXT_PUBLIC_API_ENDPOINT}/upload` — a separate admin app on a free-tier
 * Render instance — and then send the URL it returned along with the form.
 * When that host stopped answering on 2026-08-20 the browser had nowhere to
 * report it, so 594 applications were accepted with `resume_url: ''`. Taking
 * the bytes ourselves removes the third party, and with it the failure mode
 * where the only record of a CV is a URL the client claims is real.
 */

// Payload's global ceiling is 5MB (`upload.limits.fileSize` in
// payload.config.ts). Checked here too so an oversized body is refused before
// it is buffered, rather than after.
const MAX_FILE_BYTES = 5_000_000;

// Headroom over MAX_FILE_BYTES for the multipart envelope and the text fields.
const MAX_BODY_BYTES = MAX_FILE_BYTES + 512_000;

/**
 * Accepted CV types.
 *
 * `application/x-cfb` is here for the same reason it is on the collection: a
 * pre-2007 .doc is a Microsoft Compound File Binary, so a sniffer reports
 * x-cfb rather than the msword type the extension implies. Omitting it refuses
 * files production has accepted for years.
 *
 * This list is a fast rejection, not the real gate — browsers let the client
 * set `type` to anything. Payload sniffs the bytes against the collection's own
 * `mimeTypes` and refuses a mismatch regardless of what is claimed here.
 */
const ACCEPTED_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/x-cfb',
  // Browsers occasionally send this for a .doc picked from certain file
  // managers; the sniffer still has the final say.
  'application/octet-stream',
]);

/**
 * `bodyParser: false` because this route reads the multipart stream itself.
 *
 * `maxDuration` is raised off Vercel's default because this handler's work is
 * dominated by network round trips it cannot avoid, and the default was killing
 * it mid-write. Measured against production (small 10KB CV, so a floor rather
 * than a typical case):
 *
 *     payload init                       868 ms
 *     begin transaction                  871 ms
 *     resumes create (ImageKit + DB)   3,224 ms
 *     applied-jobs create (+ notify)   2,882 ms
 *     -----------------------------------------
 *     total                            8,000 ms
 *
 * The amplifier is distance: the function runs in Mumbai (bom1) and Supabase is
 * in Seoul (ap-northeast-2), ~160ms per round trip, and Payload's create path
 * makes many of them in sequence. A real multi-megabyte CV adds upload time on
 * top, which is what pushed it past the 10s default and returned
 * FUNCTION_INVOCATION_TIMEOUT to the candidate.
 *
 * This is headroom, not a fix for the latency — see the note on the transaction
 * in createApplication, and co-locating the function with the database is the
 * change that would actually make this fast.
 */
export const config = { api: { bodyParser: false }, maxDuration: 60 };

/**
 * Buffers the request, refusing anything over `limit` without reading it all.
 *
 * Returns a plain Uint8Array rather than a Buffer: `fetch`'s BodyInit does not
 * accept Node's `Buffer<ArrayBufferLike>` type, and assembling the result here
 * costs nothing extra — `Buffer.concat` would copy just the same.
 */
const readBody = async (
  req: NextApiRequest,
  limit: number
): Promise<Uint8Array<ArrayBuffer> | null> => {
  const chunks: Uint8Array[] = [];
  let total = 0;
  // eslint-disable-next-line no-restricted-syntax
  for await (const chunk of req) {
    const buf = chunk as Uint8Array;
    total += buf.length;
    if (total > limit) return null;
    chunks.push(buf);
  }

  // Backed by an explicit ArrayBuffer: a bare `new Uint8Array(n)` types as
  // Uint8Array<ArrayBufferLike>, which does not satisfy fetch's BufferSource.
  const body = new Uint8Array(new ArrayBuffer(total));
  let offset = 0;
  chunks.forEach((chunk) => {
    body.set(chunk, offset);
    offset += chunk.length;
  });
  return body;
};

/**
 * Strips everything but a basename and caps the length.
 *
 * Payload sanitises filenames itself, but this value also reaches the storage
 * adapter's path builder, and `../` in a filename is not something to pass on
 * and hope about.
 *
 * Spaces become underscores because ImageKit stores them that way. Left in,
 * `John Doe.pdf` and `John_Doe.pdf` look distinct to Payload's duplicate check
 * but are one file in ImageKit, so one candidate's CV would replace another's.
 */
const safeFilename = (raw: string): string => {
  const base = raw.split(/[/\\]/).pop() ?? 'cv';
  const cleaned = base.replace(/[^\w.-]/g, '_').replace(/^\.+/, '');
  return (cleaned || 'cv').slice(0, 120);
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

  if (rateLimited(clientIp(req))) {
    return res.status(429).json({
      success: false,
      msgText: 'Too many submissions. Please wait a moment.',
    });
  }

  const contentType = req.headers['content-type'] ?? '';
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return res
      .status(415)
      .json({ success: false, msgText: 'Expected a multipart form.' });
  }

  const raw = await readBody(req, MAX_BODY_BYTES);
  if (!raw) {
    return res.status(413).json({
      success: false,
      msgText: 'That file is too large. Please upload a CV under 5MB.',
    });
  }

  // Undici's multipart parser, which ships with Node, rather than another
  // dependency for one endpoint.
  let form: FormData;
  try {
    form = await new Request('http://careers.local/apply', {
      method: 'POST',
      headers: { 'content-type': contentType },
      body: raw,
    }).formData();
  } catch (error) {
    console.error('[careers] malformed multipart body', error);
    return res
      .status(400)
      .json({ success: false, msgText: 'We could not read that submission.' });
  }

  const field = (name: string, max?: number) =>
    str(form.get(name) ?? undefined, max);

  // Honeypot, matching the one on /api/forms/[kind]. Answered with a success
  // so a bot learns nothing from the response.
  if (field('company_website')) {
    return res
      .status(200)
      .json({ success: true, msgText: 'Created!', status: 201 });
  }

  const captchaToken = form.get('captchaToken');
  if (captchaToken !== null && !(await verifyCaptcha(captchaToken))) {
    return res.status(400).json({
      success: false,
      msgText: 'Captcha verification failed. Please try again.',
    });
  }

  const fullname = field('fullname', 200);
  const phone = field('phone', 50);
  const email = form.get('email');
  if (!fullname || !isEmail(email) || !phone) {
    return res.status(400).json({
      success: false,
      msgText: 'Name, a valid email and phone are required.',
    });
  }

  const file = form.get('resume');
  if (!(file instanceof File) || file.size === 0) {
    return res.status(400).json({
      success: false,
      msgText: 'Please attach your CV.',
    });
  }
  if (file.size > MAX_FILE_BYTES) {
    return res.status(413).json({
      success: false,
      msgText: 'That file is too large. Please upload a CV under 5MB.',
    });
  }
  if (file.type && !ACCEPTED_TYPES.has(file.type.toLowerCase())) {
    return res.status(415).json({
      success: false,
      msgText: 'Please upload your CV as a PDF or Word document.',
    });
  }

  const jobId = Number(form.get('job_id'));

  try {
    const result = await createApplication(
      {
        job_id: Number.isInteger(jobId) && jobId > 0 ? jobId : null,
        fullname,
        email: email.trim(),
        phone,
        cover_letter: field('cover_letter', 5000),
        github_url: field('github_url', 500),
        linkedin_url: field('linkedin_url', 500),
        experience: field('experience', 50),
      },
      {
        data: Buffer.from(await file.arrayBuffer()),
        name: safeFilename(file.name),
        mimetype: file.type || 'application/octet-stream',
        size: file.size,
      }
    );
    return res.status(result.success ? 201 : result.status).json(result);
  } catch (error) {
    // Payload refuses a file whose sniffed type is not on the collection's
    // list. That is the candidate's problem to fix, not a server fault, so it
    // is worth telling them apart from a genuine failure.
    const message = error instanceof Error ? error.message : '';
    if (/mime|file type/i.test(message)) {
      return res.status(415).json({
        success: false,
        msgText: 'Please upload your CV as a PDF or Word document.',
      });
    }
    console.error('[careers] application failed', error);
    return res.status(500).json({
      success: false,
      msgText: 'We could not save that. Please try again.',
    });
  }
}
