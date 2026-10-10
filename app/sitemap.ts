import type { MetadataRoute } from 'next';
import { collections } from '@/lib/collections';
import { siteUrl } from '@/lib/business';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl(), changeFrequency: 'weekly', priority: 1 },
    ...collections.map(({ slug }) => ({
      url: `${siteUrl()}/collections/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: `${siteUrl()}/terms`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${siteUrl()}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
