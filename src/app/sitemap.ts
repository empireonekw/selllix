import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/features', '/pricing', '/about', '/contact', '/privacy', '/terms', '/ebay-data', '/register', '/login']
    .map(p => ({ url: `${SITE.url}${p}`, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : 0.6 }))
}
