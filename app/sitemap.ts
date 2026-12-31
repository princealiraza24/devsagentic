import type { MetadataRoute } from 'next';
import {absoluteUrl} from '@/lib/site';
import {articles} from '@/lib/articles';
import {tools} from '@/lib/tools';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    '',
    '/about',
    '/advertising-disclosure',
    '/blog',
    '/contact',
    '/cookies',
    '/editorial-policy',
    '/mcp-servers',
    '/privacy',
    '/skills',
    '/agents',
    '/frameworks',
    '/terms',
    '/tools',
    '/author/ali-raza',
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date('2026-12-24T12:00:00Z'),
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.6,
  }));
  const toolEntries: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: absoluteUrl(tool.href),
    lastModified: new Date('2026-12-24T12:00:00Z'),
    changeFrequency: 'weekly',
    priority: 0.6,
  }));
  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: absoluteUrl(article.path),
    lastModified: new Date(`${article.updatedAt}T12:00:00Z`),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...staticEntries, ...toolEntries, ...articleEntries];
}
