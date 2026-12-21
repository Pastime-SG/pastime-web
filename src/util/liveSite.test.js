import { isLiveSite } from './liveSite';

describe('isLiveSite', () => {
  it('is true only for pastime.sg', () => {
    expect(isLiveSite('https://pastime.sg')).toBe(true);
    expect(isLiveSite('https://www.pastime.sg')).toBe(true);
    expect(isLiveSite('http://localhost:3000')).toBe(false);
    expect(isLiveSite('https://pastime-web-staging-7b04569.kuberns.cloud')).toBe(false);
    expect(isLiveSite(undefined)).toBe(false);
  });
});
