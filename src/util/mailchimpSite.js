/**
 * Mailchimp's connected site script (Mailchimp > Connect your site), for the Live marketplace.
 *
 * It lets Mailchimp show the pop-up forms made there and follow site visits. Like the Meta Pixel, it's
 * loaded only on the Live site. It's added in util/includeScripts.js as a plain script tag, so that
 * it's in the server-rendered page, where Mailchimp's "Check connection" can find it.
 * Its domains are allowed in server/csp.js.
 */

import { isLiveSite } from './liveSite';

const MAILCHIMP_SITE_SCRIPT_URL =
  'https://chimpstatic.com/mcjs-connected/js/users/585ce2a01fb4e78b4be976dce/e20d25699dc740f48acfc0c30.js';

/**
 * The address of Mailchimp's site script, or null if it isn't used on this site.
 *
 * @param {string} marketplaceRootURL E.g. https://pastime.sg
 * @returns {string|null}
 */
export const getMailchimpSiteScriptUrl = marketplaceRootURL =>
  isLiveSite(marketplaceRootURL) ? MAILCHIMP_SITE_SCRIPT_URL : null;
