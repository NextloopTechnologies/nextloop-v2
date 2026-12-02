type FileUploadAPIResponse = {
  fileId: string;
  url: string;
};

/** Why an upload did not produce a URL. Drives the message the candidate sees. */
export type UploadFailureReason =
  | 'not-configured'
  | 'timeout'
  | 'network'
  | 'rejected'
  | 'no-url';

export type UploadResult =
  | { success: true; data: FileUploadAPIResponse }
  | { success: false; reason: UploadFailureReason };

/**
 * Uploads a CV to the legacy admin host at `${NEXT_PUBLIC_API_ENDPOINT}/upload`.
 *
 * This function used to catch every failure and return a bare
 * `{ success: false }` with no reason — and because it caught rather than threw,
 * the caller's `try/catch` never fired and its error message was unreachable
 * code. The result: 594 applications between 2026-08-20 and 2026-12-02 reached
 * HR with no CV attached, each one having told the candidate "Thankyou for
 * applying!". Returning a *reason* is what lets the form say something true.
 *
 * Two behaviours of the host drive the rest:
 *
 *  1. It is a free-tier Render service that spins down when idle. A cold start
 *     measured 34.7s. Without a timeout the fetch hangs for as long as the
 *     browser allows, with the submit button disabled and nothing explaining
 *     why. `UPLOAD_TIMEOUT_MS` is set deliberately *longer* than the observed
 *     cold start so a slow wake still succeeds rather than being cut off a
 *     second before it would have worked.
 *  2. It can answer 200 with `success: true` and no `url`. That is a failed
 *     upload wearing a success response, and treating it as success is the
 *     other half of how empty `resume_url` values got through.
 *
 * Never throws. Callers branch on `success` and must not rely on `try/catch`.
 */
const UPLOAD_TIMEOUT_MS = 60_000;

export const uploadResume = async (
  resumeFile: FormData
): Promise<UploadResult> => {
  const endpoint = process.env.NEXT_PUBLIC_API_ENDPOINT;
  if (!endpoint) {
    console.error('UPLOAD_ERROR: NEXT_PUBLIC_API_ENDPOINT is not set');
    return { success: false, reason: 'not-configured' };
  }

  // Manual AbortController rather than AbortSignal.timeout(): this file is
  // compiled against an es5 target and the static method is not in the lib.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);

  try {
    const response = await fetch(`${endpoint}/upload`, {
      method: 'POST',
      body: resumeFile,
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error('UPLOAD_ERROR: HTTP', response.status);
      return { success: false, reason: 'rejected' };
    }

    const {
      data,
      success,
    }: { data: FileUploadAPIResponse | null; success: boolean } =
      await response.json();

    if (!success || !data?.url) {
      console.error('UPLOAD_ERROR: response carried no URL');
      return { success: false, reason: 'no-url' };
    }

    return { success: true, data };
  } catch (error) {
    const aborted = controller.signal.aborted;
    console.error('UPLOAD_ERROR', aborted ? 'timed out' : error);
    return { success: false, reason: aborted ? 'timeout' : 'network' };
  } finally {
    clearTimeout(timer);
  }
};
