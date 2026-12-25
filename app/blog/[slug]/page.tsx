import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArticleShell from '@/components/ArticleShell';
import NewArticleBody, { newArticleSlugs } from '@/components/NewArticleBody';
import { articles, getArticle } from '@/lib/articles';

export function generateStaticParams() {
  return newArticleSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article || !newArticleSlugs.includes(slug)) return {};

  return {
    title: article.title,
    description: article.description,
    authors: [{ name: article.author, url: '/author/ali-raza' }],
    alternates: { canonical: article.path },
    openGraph: {
      title: article.title,
      description: article.description,
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.author],
      images: [article.image || '/opengraph-image'],
    },
  };
}

export default async function NewBlogArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article || !articles.some((item) => item.slug === slug && newArticleSlugs.includes(slug))) {
    notFound();
  }

  return (
    <ArticleShell article={article}>
      <NewArticleBody slug={slug} />
    </ArticleShell>
  );
}
