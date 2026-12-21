/**
 * Whether the app runs as the Live site (pastime.sg). Services that collect real data (Meta Pixel,
 * Mailchimp signups) are only used there, so that dev and local test data stays out of them.
 */

const LIVE_HOSTNAMES = ['pastime.sg', 'www.pastime.sg'];

const getHostname = url => {
  try {
    return new URL(url).hostname;
  } catch (e) {
    return null;
  }
};

/**
 * @param {string} marketplaceRootURL E.g. https://pastime.sg
 * @returns {boolean}
 */
export const isLiveSite = marketplaceRootURL =>
  LIVE_HOSTNAMES.includes(getHostname(marketplaceRootURL));
