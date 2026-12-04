export function utmUrl(campaign: string): string {
  const q = new URLSearchParams({ utm_source: 'jag-art', utm_medium: 'referral', utm_campaign: campaign });
  return `https://dfwsc.com/?${q.toString()}`;
}
