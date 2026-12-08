/**
 * The site's booking flow: the Calendly page the popup form's
 * "Book consultation" button already opens (src/components/PopupForm.tsx).
 * It opens in a new tab because the site's CSP `frame-src` does not allow
 * embedding Calendly; an inline widget would need that header changed.
 */
export const BOOKING_URL = 'https://calendly.com/piyush-cwqc/quick-discussion';
