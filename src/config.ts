import { utmUrl } from './lib/utm';

export const SITE_TITLE = 'J.N. Ervin Elementary Art';
export const SCHOOL_URL = 'https://ervin.dallasisd.org/';
export const SITE_DESC = 'Find school programs, performances and art lessons from the jnervin art YouTube channel, then like, subscribe and comment.';
export const CHANNEL_URL = 'https://www.youtube.com/@jnervinart8889';
export const SUBSCRIBE_URL = `${CHANNEL_URL}?sub_confirmation=1`;
export const CHANNEL_VIDEOS_URL = `${CHANNEL_URL}/videos`;
export const INDEXABLE = true;
export const THEME_COLOR = '#ffd23f';

export const PROMO = {
  enabled: true,
  label: 'Built by DFW Software Consulting',
  footerUrl: 'https://dfwsc.com/?utm_source=jag-art&utm_medium=referral&utm_campaign=footer',
};

export const SIDE_AD = {
  enabled: true,
  badge: 'Ad',
  name: 'DFW Software Consulting',
  copy: 'Need custom software — or just a website for your business? DFW Software Consulting can take care of that for you.',
  cta: "Let's talk →",
  tab: 'DFWSC · Need a website?',
  url: utmUrl('sidebar'),
};

export const DISCLAIMER =
  'Unofficial fan site — not affiliated with Dallas ISD or J.N. Ervin Elementary. All videos belong to the jnervin art YouTube channel.';
