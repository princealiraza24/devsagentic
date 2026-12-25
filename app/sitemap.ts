import type { MetadataRoute } from 'next';
import {absoluteUrl} from '@/lib/site';
import {articles} from '@/lib/articles';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    '',
    '/about',
    '/advertising-disclosure',
    '/blog',
    '/contact',
    '/cookies',
    '/editorial-policy',
    '/privacy',
    '/terms',
    '/tools/token-estimator',
    '/tools',
    '/tools/json-formatter',
    '/tools/llm-cost-calculator',
    '/tools/json-schema-generator',
    '/tools/tool-schema-validator',
    '/tools/jwt-decoder',
    '/tools/context-window-planner',
    '/tools/rag-chunk-visualizer',
    '/author/ali-raza',
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date('2026-12-24T12:00:00Z'),
    changeFrequency: path.startsWith('/blog/') ? 'monthly' : 'weekly',
    priority: path === '' ? 1 : path.startsWith('/blog/') ? 0.8 : 0.6,
  }));
  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: absoluteUrl(article.path),
    lastModified: new Date(`${article.updatedAt}T12:00:00Z`),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...staticEntries, ...articleEntries];
}
