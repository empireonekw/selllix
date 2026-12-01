/** Brand and legal facts used across the site. */
export const SITE = {
  name: 'Selllix',
  domain: 'selllix.com',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://selllix.com',
  tagline: 'Research, list and grow on eBay with real marketplace data.',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@selllix.com',
  // Required wording: Selllix is an independent tool, not part of eBay.
  ebayNotice: 'eBay and the eBay logo are trademarks of eBay Inc. Selllix is an independent service and is not affiliated with, endorsed or sponsored by eBay Inc. Marketplace data is provided through the official eBay APIs.',
  legalUpdated: 'December 1, 2026',
}
