/** Business details used in page metadata and search engine schema. Change them here once. */
export const SITE = {
  name: 'Steward Eye',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://stewardeye.com').replace(/\/$/, ''),
  description: 'A digital marketing agency in Ghana: websites, social media, ads, branding, SMS and email for businesses that want more customers.',
  phone: '+233533806791',
  founder: 'Ben-oni Blay',
  author: 'Ben-oni Blay', // shown as the writer of blog articles
  // No street or town shown for now, only the country. Add locality and region here when you want them public.
  address: { country: 'GH' } as { locality?: string; region?: string; country: string },
  // Add your profile links when they're ready, e.g. 'https://www.instagram.com/stewardeye'.
  // They tell Google these accounts belong to you. Also add them in scripts/menus.py for the footer.
  social: ['https://www.facebook.com/profile.php?id=61596258899609', 'https://www.instagram.com/stewardeyeagency/', 'https://www.tiktok.com/@stewardeye'] as string[],
};

export const abs = (path: string) => SITE.url + (path.startsWith('/') ? path : '/' + path);
