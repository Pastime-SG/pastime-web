import { getMetaPixelId, initMetaPixel, trackMetaPixelPageView } from './metaPixel';

describe('metaPixel', () => {
  const originalEnv = process.env.REACT_APP_META_PIXEL_ID;
  afterEach(() => {
    process.env.REACT_APP_META_PIXEL_ID = originalEnv;
    delete window.fbq;
    delete window._fbq;
  });

  it('is used only on the Live site', () => {
    delete process.env.REACT_APP_META_PIXEL_ID;
    expect(getMetaPixelId('https://pastime.sg')).toBe('1136558619015982');
    expect(getMetaPixelId('http://pastime.sg')).toBe('1136558619015982');
    expect(getMetaPixelId('https://www.pastime.sg')).toBe('1136558619015982');
    expect(getMetaPixelId('https://pastime-web-staging-7b04569.kuberns.cloud')).toBeNull();
    expect(getMetaPixelId('http://localhost:3000')).toBeNull();
    expect(getMetaPixelId(undefined)).toBeNull();
  });

  it('can be set with REACT_APP_META_PIXEL_ID', () => {
    process.env.REACT_APP_META_PIXEL_ID = '123';
    expect(getMetaPixelId('http://localhost:3000')).toBe('123');
  });

  it('queues init and the first PageView once, then PageViews on navigation', () => {
    initMetaPixel('123');
    initMetaPixel('123');
    trackMetaPixelPageView();
    const calls = window.fbq.queue.map(args => Array.from(args));
    expect(calls).toEqual([
      ['init', '123'],
      ['track', 'PageView'],
      ['track', 'PageView'],
    ]);
    // Meta's script is added once, after window.fbq is set up
    expect(document.querySelectorAll('script[src*="fbevents.js"]')).toHaveLength(1);
  });
});
