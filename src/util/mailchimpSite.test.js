import { getMailchimpSiteScriptUrl } from './mailchimpSite';

describe('getMailchimpSiteScriptUrl', () => {
  it('is used only on the Live site', () => {
    expect(getMailchimpSiteScriptUrl('https://pastime.sg')).toMatch(
      /^https:\/\/chimpstatic\.com\/mcjs-connected\/js\/users\/.+\.js$/
    );
    expect(getMailchimpSiteScriptUrl('http://localhost:3000')).toBeNull();
    expect(getMailchimpSiteScriptUrl('https://staging.example.com')).toBeNull();
    expect(getMailchimpSiteScriptUrl(undefined)).toBeNull();
  });
});
