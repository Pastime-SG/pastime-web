/**
 * Meta (Facebook) Pixel for the Live marketplace.
 *
 * The pixel is loaded only on the Live site (pastime.sg), so that the dev and local sites don't
 * send test visits to the ad account. REACT_APP_META_PIXEL_ID overrides it (e.g. to test a pixel
 * elsewhere).
 *
 * It's set up from util/includeScripts.js. It sends the first PageView on page load;
 * in-app navigation sends the rest (see MetaPixelHandler in analytics/handlers.js).
 * Its domains are allowed in server/csp.js.
 */

const META_PIXEL_SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js';

const LIVE_PIXEL_ID = '1136558619015982';
const LIVE_HOSTNAMES = ['pastime.sg', 'www.pastime.sg'];

const getHostname = url => {
  try {
    return new URL(url).hostname;
  } catch (e) {
    return null;
  }
};

/**
 * The Meta Pixel id to use, or null if the pixel isn't used on this site.
 *
 * @param {string} marketplaceRootURL E.g. https://pastime.sg
 * @returns {string|null}
 */
export const getMetaPixelId = marketplaceRootURL => {
  const fromEnv = process.env.REACT_APP_META_PIXEL_ID;
  if (fromEnv) {
    return fromEnv;
  }
  return LIVE_HOSTNAMES.includes(getHostname(marketplaceRootURL)) ? LIVE_PIXEL_ID : null;
};

/**
 * Set up window.fbq and load Meta's script (Meta's base code, without an inline script), and send
 * the first PageView. Calls are queued until the script has loaded. Runs once per page load.
 * The script must be added after window.fbq exists: it takes over the queue when it loads.
 *
 * @param {string} pixelId
 */
export const initMetaPixel = pixelId => {
  if (typeof window === 'undefined' || !pixelId || window.fbq) {
    return;
  }
  const fbq = function() {
    fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments);
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  if (!window._fbq) {
    window._fbq = fbq;
  }
  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');

  const script = document.createElement('script');
  script.async = true;
  script.src = META_PIXEL_SCRIPT_URL;
  document.head.appendChild(script);
};

/**
 * Send a PageView (in-app navigation).
 */
export const trackMetaPixelPageView = () => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'PageView');
  }
};
