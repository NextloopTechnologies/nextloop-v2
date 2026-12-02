import type { NextApiRequest } from 'next';

/**
 * The guard layer shared by every public form endpoint.
 *
 * These lived inside `src/pages/api/forms/[kind].ts` until the careers form
 * needed its own route (CV uploads are multipart, which that handler's JSON
 * body parser cannot accept). Copying them would have meant two rate limiters
 * with separate buckets and two definitions of "is this a valid email" drifting
 * apart, so they moved here instead and both routes import them.
 *
 * This file is deliberately NOT under `src/pages/`, where every module becomes
 * a routable endpoint.
 */

// ---------------------------------------------------------------------------
// Rate limiting
//
// In-memory, so it is per-instance and resets on deploy. That is a real
// limitation and worth naming: it slows a single crude source, it does not stop
// a distributed one. It is here because the alternative today is nothing at
// all; a shared store is the upgrade when there is somewhere to put it.
//
// One module-level map now covers every form route, so a bot cannot get a fresh
// allowance by alternating between the contact form and the careers form.
// ---------------------------------------------------------------------------

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

export const rateLimited = (ip: string): boolean => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(
    (t: number) => now - t < WINDOW_MS
  );
  recent.push(now);
  hits.set(ip, recent);

  // Bound the map so a spray of unique IPs cannot grow it without limit.
  if (hits.size > 5000) {
    Array.from(hits.keys()).forEach((key) => {
      const times = hits.get(key) ?? [];
      if (times.every((t: number) => now - t >= WINDOW_MS)) hits.delete(key);
    });
  }
  return recent.length > MAX_PER_WINDOW;
};

export const clientIp = (req: NextApiRequest): string => {
  const forwarded = req.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded)
    ? forwarded[0]
    : forwarded?.split(',')[0];
  return (first ?? req.socket.remoteAddress ?? 'unknown').trim();
};

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export const str = (value: unknown, max = 2000): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, max) : undefined;
};

/** Deliberately permissive: this rejects nonsense, the mail provider judges deliverability. */
export const isEmail = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) &&
  value.length < 320;

// ---------------------------------------------------------------------------
// Captcha
// ---------------------------------------------------------------------------

/**
 * Is a real secret configured?
 *
 * A secret that equals the published site key is not a secret — it is the same
 * string the browser already has. In this repo's .env.local both variables hold
 * an identical 11-character placeholder, which means captcha verification
 * cannot succeed for anyone.
 *
 * That leaves a genuine choice, and neither default is obviously right:
 * enforcing would reject every popup submission until real keys are set, while
 * skipping quietly would be the security theatre this endpoint exists to
 * remove. So: enforcement is skipped only when the secret is *definitionally
 * absent* — missing, or identical to the public key — and says so loudly every
 * time. Once a real secret is set, enforcement is strict with no flag to flip.
 *
 * Validation and rate limiting apply either way.
 */
export const captchaConfigured = (): boolean => {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return false;
  if (secret === process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) return false;
  return true;
};

export const verifyCaptcha = async (token: unknown): Promise<boolean> => {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!captchaConfigured()) {
    console.error(
      '[forms] reCAPTCHA is NOT configured (RECAPTCHA_SECRET_KEY is missing, or ' +
        'identical to NEXT_PUBLIC_RECAPTCHA_SITE_KEY). Submissions are accepted ' +
        'without captcha verification until a real secret is set.'
    );
    return true;
  }
  if (typeof token !== 'string' || token.length === 0) return false;

  try {
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: secret as string, response: token }),
    });
    const body = (await res.json()) as { success?: boolean };
    return body.success === true;
  } catch (error) {
    console.error('[forms] captcha verification failed to complete', error);
    return false;
  }
};
