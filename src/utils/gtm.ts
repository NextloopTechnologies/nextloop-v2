/** Google Tag Manager container used site-wide. */
export const GTM_ID = 'GTM-TXGJTWK9';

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
