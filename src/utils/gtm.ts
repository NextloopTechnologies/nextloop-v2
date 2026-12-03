/** Google Tag Manager container used site-wide. */
export const GTM_ID = 'GTM-TXGJTWK9';

/**
 * GA4 property, loaded directly rather than from inside the GTM container.
 *
 * This is deliberately still here, and it is temporary.
 *
 * The point of the GTM migration is for GA4 to be fired from the container, so
 * removing the hard-coded tag was the right direction. But the published
 * `GTM-TXGJTWK9` container is empty — the live gtm.js reports
 * `"tags":[],"predicates":[],"rules":[]` — so shipping that removal on its own
 * would not have moved analytics from one source to another, it would have left
 * the site with none at all, while still paying ~115KB gzipped for a container
 * that fires nothing.
 *
 * The two cannot double-count while the container has no GA4 tag, because only
 * one of them exists.
 *
 * REMOVE THIS, `getGa4ConfigScript` below, and the two <Script> tags in
 * _app.tsx that use them, as soon as the container has a *published* GA4
 * configuration tag for this same property. Saving a tag in a GTM workspace is
 * not enough — an unpublished workspace looks correct inside the GTM UI and
 * stays empty from outside. Confirm with:
 *
 *     curl -s 'https://www.googletagmanager.com/gtm.js?id=GTM-TXGJTWK9' \
 *       | grep -o '"tags":\[[^]]*\]' | head -c 120
 */
export const GA4_ID = 'G-1Z6KPDDQSB';

/**
 * Official GTM bootstrap as a named function (IIFE).
 * Loads gtm.js once and pushes the gtm.js start event into dataLayer.
 */
export function getGtmBootstrapScript(id: string = GTM_ID): string {
  return `
    (function initGoogleTagManager(w,d,s,l,i){
      w[l]=w[l]||[];
      w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});
      var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),
          dl=l!='dataLayer'?'&l='+l:'';
      j.async=true;
      j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
      f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${id}');
  `;
}

/**
 * The gtag.js config half of the GA4 install, kept byte-for-byte equivalent to
 * what production ran before the GTM change so the data series does not step.
 *
 * Shares `window.dataLayer` with the GTM bootstrap above, which is the
 * documented arrangement: gtag pushes its arguments object, GTM pushes its own
 * events, and neither reads the other's.
 */
export function getGa4ConfigScript(id: string = GA4_ID): string {
  return `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${id}');
  `;
}
