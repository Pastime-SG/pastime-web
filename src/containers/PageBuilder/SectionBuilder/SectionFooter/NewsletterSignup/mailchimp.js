/**
 * Pastime's Mailchimp signup form (audience "Pastime", tag 8340111). Subscriptions are sent with
 * Mailchimp's JSONP endpoint (post-json), so that the visitor stays on the page and sees the result.
 */
const MAILCHIMP_URL = 'https://pastime.us17.list-manage.com/subscribe/post-json';
const MAILCHIMP_USER = '585ce2a01fb4e78b4be976dce';
const MAILCHIMP_LIST_ID = 'c5f451e2c0';
const MAILCHIMP_FORM_ID = '00c2b5e2f0';
const MAILCHIMP_TAGS = '8340111';
const TIMEOUT_MS = 15000;

let callbackCount = 0;

/**
 * Subscribe an email address to the Mailchimp audience.
 *
 * @param {Object} params
 * @param {string} params.email
 * @param {string} params.firstName
 * @returns {Promise<'success'|'already-subscribed'|'error'>}
 */
export const subscribeToNewsletter = ({ email, firstName }) =>
  new Promise(resolve => {
    callbackCount += 1;
    const callbackName = `pastimeMailchimp${Date.now()}${callbackCount}`;
    const params = new URLSearchParams({
      u: MAILCHIMP_USER,
      id: MAILCHIMP_LIST_ID,
      f_id: MAILCHIMP_FORM_ID,
      EMAIL: email,
      FNAME: firstName,
      tags: MAILCHIMP_TAGS,
      // Mailchimp's bot check: this field must be empty
      [`b_${MAILCHIMP_USER}_${MAILCHIMP_LIST_ID}`]: '',
      c: callbackName,
    });
    const script = document.createElement('script');

    let timeout = null;
    const finish = result => {
      clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
      resolve(result);
    };
    timeout = setTimeout(() => finish('error'), TIMEOUT_MS);

    window[callbackName] = response => {
      if (response?.result === 'success') {
        finish('success');
      } else if (/already subscribed/i.test(response?.msg || '')) {
        finish('already-subscribed');
      } else {
        finish('error');
      }
    };
    script.onerror = () => finish('error');
    script.src = `${MAILCHIMP_URL}?${params.toString()}`;
    document.body.appendChild(script);
  });
