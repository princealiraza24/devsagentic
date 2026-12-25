import type { ReactNode } from 'react';
import { absoluteUrl } from '@/lib/site';
import type { Article } from '@/lib/articles';
import RelatedArticles from '@/components/RelatedArticles';

export default function ArticleShell({ article, children }: { article: Article; children: ReactNode }) {
  const articleUrl = absoluteUrl(article.path);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: article.title,
            description: article.description,
            url: articleUrl,
            mainEntityOfPage: articleUrl,
            ...(article.image ? { image: absoluteUrl(article.image) } : {}),
            datePublished: article.publishedAt,
            dateModified: article.updatedAt,
            author: {
              '@type': 'Person',
              name: article.author,
              url: absoluteUrl('/author/ali-raza'),
            },
            publisher: {
              '@type': 'Person',
              name: article.author,
              url: absoluteUrl('/author/ali-raza'),
            },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blog') },
              { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
            ],
          }),
        }}
      />
      <header className="mb-10 text-center">
        <p className="mb-2 text-sm font-medium text-blue-600">{article.category}</p>
        <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {article.title}
        </h1>
        <div className="text-sm text-slate-500">
          By <a href="/author/ali-raza" className="hover:text-blue-600">{article.author}</a>
          {' '}•{' '}
          <time dateTime={article.publishedAt}>
            {new Date(`${article.publishedAt}T12:00:00`).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </time>
          {' '}•{' '}{article.readingTime}
        </div>
        <p className="mt-3 text-sm text-slate-500">
          Updated {new Date(`${article.updatedAt}T12:00:00`).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </header>

      {children}

      <div className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Article tags">
        {article.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-16 flex flex-col gap-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-start md:p-8">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white shadow-sm">
          AR
        </div>
        <div className="text-center sm:text-left">
          <h2 className="mb-2 text-xl font-bold text-slate-900">About Ali Raza</h2>
          <p className="leading-relaxed text-slate-600">
            Ali is a software engineering student at Riphah International University and the
            founder of the digital agency Ionix Growth. He writes about modern web architecture,
            developer tooling, and integrating AI workflows into web applications.
          </p>
        </div>
      </div>
      <RelatedArticles slug={article.slug} />
    </article>
  );
}
