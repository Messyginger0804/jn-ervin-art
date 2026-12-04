import { describe, it, expect } from 'vitest';
import { utmUrl } from '../src/lib/utm';
import { SIDE_AD, PROMO } from '../src/config';

describe('utmUrl', () => {
  it('builds the sidebar link', () => {
    expect(utmUrl('sidebar')).toBe('https://dfwsc.com/?utm_source=jag-art&utm_medium=referral&utm_campaign=sidebar');
  });
  it('encodes the campaign', () => {
    expect(utmUrl('a b&c')).toContain('utm_campaign=a+b%26c');
  });
  it('SIDE_AD uses the sidebar link and the footer link is unchanged', () => {
    expect(SIDE_AD.url).toBe(utmUrl('sidebar'));
    expect(PROMO.footerUrl).toBe(utmUrl('footer'));
  });
});
