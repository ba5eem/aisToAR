import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE = 'https://ais-to-ar.cyclebyte.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '/',
    '/demo/',
    '/architecture/',
    '/engineering/',
    '/history/',
    '/about/',
    '/hire/',
    '/privacy/',
  ];

  return routes.map((route) => ({
    url: `${BASE}${route}`,
    lastModified: '2026-12-06',
    changeFrequency: 'monthly',
    priority: route === '/' ? 1.0 : 0.8,
  }));
}
