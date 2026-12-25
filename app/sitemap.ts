import type { MetadataRoute } from 'next';
import {absoluteUrl} from '@/lib/site';
import {articles} from '@/lib/articles';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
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

  const articleByPath = new Map(articles.map((article) => [article.path, article]));

  return [...pages, ...articles.map((article) => article.path)].map((path) => {
    const article = articleByPath.get(path);
    return {
      url: absoluteUrl(path),
      lastModified: article
        ? new Date(`${article.updatedAt}T12:00:00Z`)
        : new Date('2026-12-24T12:00:00Z'),
      changeFrequency: path.startsWith('/blog/') ? 'monthly' : 'weekly',
      priority: path === '' ? 1 : path.startsWith('/blog/') ? 0.8 : 0.6,
    };
  });
}
